import { getAdminChatId, isAdminTelegramId } from "@/lib/telegram/env";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getRequest } from "@tanstack/react-start/server";
import { content } from "./content";
import { formatDateTime, formatPrice } from "./format";


export type TelegramUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
};

export type ClientSession = {
  telegramId: string;
  isAdmin: boolean;
  firstName: string;
};

type BookingNotice = {
  id: number;
  service_name: string;
  barber_name: string;
  date: string;
  time: string;
  price: number;
  client_name: string;
  phone: string;
  comment: string;
  telegram_id: string;
};

function readEnv(name: string): string {
  const env =
    typeof process === "undefined"
      ? undefined
      : (process.env as Record<string, string | undefined> | undefined);
  const value = env?.[name];
  return typeof value === "string" ? value.trim() : "";
}

export function getBotToken() {
  return readEnv("TELEGRAM_BOT_TOKEN");
}

export function publicOriginFromRequest(request?: Request) {
  const req = request ?? getRequest();
  const url = new URL(req.url);
  const host =
    req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? url.host;
  const proto =
    req.headers.get("x-forwarded-proto") ??
    (url.protocol === "http:" ? "http" : "https");
  return `${proto}://${host}`;
}

export function verifyInitData(initData: string, token: string) {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");
  const secretKey = createHmac("sha256", "WebAppData").update(token).digest();
  const digest = createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");
  const left = Buffer.from(digest, "hex");
  const right = Buffer.from(hash, "hex");
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return null;
  }
  const authDate = Number(params.get("auth_date") ?? "0");
  if (authDate && Date.now() / 1000 - authDate > 60 * 60 * 24) {
    return null;
  }
  const raw = params.get("user");
  if (!raw) return null;
  try {
    const user = JSON.parse(raw) as TelegramUser;
    if (typeof user.id !== "number") return null;
    return user;
  } catch {
    return null;
  }
}

function isAdminId(id: string | number) {
  return isAdminTelegramId(id);
}

export function resolveClient(input: {
  initData?: string;
  previewId?: string;
}): ClientSession {
  const token = getBotToken();
  const initData = input.initData?.trim() ?? "";
  if (token && initData) {
    const user = verifyInitData(initData, token);
    if (!user) {
      throw new Error(content.errors.session);
    }
    return {
      telegramId: String(user.id),
      isAdmin: isAdminId(user.id),
      firstName: user.first_name ?? "",
    };
  }
  return {
    telegramId: input.previewId?.trim() || "web-guest",
    isAdmin: false,
    firstName: "",
  };
}

export function requireAdmin(input: {
  initData?: string;
  previewId?: string;
}) {
  const session = resolveClient(input);
  if (!session.isAdmin) {
    throw new Error(content.errors.forbidden);
  }
  return session;
}

async function telegramCall(method: string, payload: Record<string, unknown>) {
  const token = getBotToken();
  if (!token) return { ok: false as const, description: "no token" };
  const response = await fetch(
    `https://api.telegram.org/bot${token}/${method}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  return (await response.json()) as {
    ok: boolean;
    description?: string;
  };
}

function webAppKeyboard(appUrl: string) {
  return {
    keyboard: [
      [
        {
          text: content.bot.bookButton,
          web_app: { url: appUrl },
        },
      ],
    ],
    resize_keyboard: true,
    is_persistent: true,
  };
}

export async function sendStartMessage(chatId: number, origin: string) {
  const appUrl = origin.startsWith("https://") ? origin : "";
  const markup = appUrl ? webAppKeyboard(appUrl) : undefined;
  await telegramCall("sendMessage", {
    chat_id: chatId,
    text: content.bot.startText,
    ...(markup ? { reply_markup: markup } : {}),
  });
}

export function formatAdminNotice(booking: BookingNotice) {
  const n = content.notice;
  return [
    n.adminTitle(booking.id),
    `${n.service}: ${booking.service_name}`,
    `${n.barber}: ${booking.barber_name}`,
    `${n.when}: ${formatDateTime(booking.date, booking.time)}`,
    `${n.price}: ${formatPrice(booking.price)}`,
    `${n.name}: ${booking.client_name}`,
    `${n.phone}: ${booking.phone}`,
    `${n.comment}: ${booking.comment.trim() || content.admin.dash}`,
  ].join("\n");
}

export function formatClientNotice(booking: BookingNotice) {
  return [
    content.notice.clientTitle,
    "",
    `${booking.service_name} · ${booking.barber_name}`,
    formatDateTime(booking.date, booking.time),
  ].join("\n");
}

export async function notifyBooking(booking: BookingNotice) {
  const token = getBotToken();
  if (!token) {
    console.error("[forge] notify skipped: TELEGRAM_BOT_TOKEN is not set");
    return;
  }
  const adminText = formatAdminNotice(booking);
  const { notifyLead } = await import("@/lib/telegram/notify");
  await notifyLead({ demo: "forge", text: adminText });

  const clientId = Number(booking.telegram_id);
  if (!Number.isFinite(clientId) || clientId <= 0) return;
  try {
    const clientResult = await telegramCall("sendMessage", {
      chat_id: clientId,
      text: formatClientNotice(booking),
      disable_web_page_preview: true,
    });
    if (!clientResult.ok) {
      console.error("[forge] notifyClient failed:", clientResult.description);
    }
  } catch (err) {
    console.error("[forge] notifyClient error:", err);
  }
}

let webhookReadyFor: string | null = null;

export async function ensureTelegramWebhook(origin?: string) {
  return { ok: true, skipped: true };

  const token = getBotToken();
  if (!token) return { ok: false, reason: "no token" as const };
  const resolved = origin ?? publicOriginFromRequest();
  if (!resolved.startsWith("https://")) {
    return { ok: false, reason: "http" as const };
  }
  const url = `${resolved}/api/telegram/webhook`;
  if (webhookReadyFor === url) return { ok: true, url };
  await telegramCall("setMyCommands", { commands: [] });
  const result = { ok: true, description: "skipped" };
  if (result.ok) webhookReadyFor = url;
  return { ok: result.ok, url, description: result.description };
}

export async function handleTelegramUpdate(
  update: { message?: { chat?: { id?: number }; text?: string } },
  origin: string,
) {
  const text = update.message?.text?.trim() ?? "";
  const chatId = update.message?.chat?.id;
  if (!chatId) return;
  if (!text.startsWith("/start")) return;
  await sendStartMessage(chatId, origin);
}
