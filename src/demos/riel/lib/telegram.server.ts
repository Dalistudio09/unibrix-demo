import { getAdminChatId, isAdminTelegramId } from "@/lib/telegram/env";
import { createHmac, timingSafeEqual } from "node:crypto";
import { copy } from "./content";
import {
  budgetDisplay,
  durationDisplay,
  formatCheckIn,
  legalLabel,
  petsLabel,
  roomsLabel,
  stayLabel,
  typeLabel,
} from "./format";
import { listingById } from "./listings";
import type { TelegramUser as TgUser } from "./telegram";
import type { Lead, Session } from "./types";

type TelegramResult = { ok?: boolean; description?: string; result?: { message_id?: number } };

function botToken(): string {
  return (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
}

export function hasBotToken(): boolean {
  return botToken().length > 0;
}

function appUrlFromEnv(): string {
  const explicit = (process.env.TELEGRAM_WEBAPP_URL ?? "").trim().replace(/\/$/, "");
  if (explicit) return explicit;
  const prod = (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "").trim();
  if (prod) return `https://${prod.replace(/^https?:\/\//, "")}`;
  const vercel = (process.env.VERCEL_URL ?? "").trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "")}`;
  return "";
}

export function resolveAppUrl(requestUrl?: string): string {
  const fromEnv = appUrlFromEnv();
  if (fromEnv) return fromEnv;
  if (!requestUrl) return "";
  try {
    return new URL(requestUrl).origin;
  } catch {
    return "";
  }
}

export function originFromRequest(request: Request): string {
  const fromEnv = appUrlFromEnv();
  if (fromEnv) return fromEnv;
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "")
    .split(",")[0]
    .trim();
  if (host && !host.startsWith("127.") && !host.startsWith("localhost")) {
    return `https://${host}`;
  }
  return resolveAppUrl(request.url);
}

function httpsAppUrl(origin: string): string {
  const resolved = resolveAppUrl(origin) || origin;
  if (resolved.startsWith("https://")) return resolved.replace(/\/$/, "");
  return "";
}

function isVercelRuntime(): boolean {
  return Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
}

function allowDeskWithoutTelegram(): boolean {
  if (process.env.RIEL_PREVIEW_ADMIN === "1") return true;
  if (isVercelRuntime()) return false;
  return process.env.NODE_ENV !== "production";
}

export function parseInitData(initData: string): TgUser | null {
  const token = botToken();
  if (!initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  const userRaw = params.get("user");
  if (!userRaw) return null;

  let user: TgUser;
  try {
    user = JSON.parse(userRaw) as TgUser;
  } catch {
    return null;
  }

  if (!token) {
    // Local preview without a bot token. Production always has TELEGRAM_BOT_TOKEN
    // and must verify HMAC — unsigned initData is not trusted.
    return user;
  }
  if (!hash) return null;

  params.delete("hash");
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  const digest = createHmac("sha256", secret).update(dataCheckString).digest("hex");
  const a = Buffer.from(digest, "hex");
  const b = Buffer.from(hash, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return user;
}

export function resolveSession(initData: string): Session {
  const user = parseInitData(initData);
  if (user && isAdminTelegramId(user.id)) {
    return {
      isAdmin: true,
      preview: false,
      telegramUserId: String(user.id),
    };
  }
  if (user) {
    return {
      isAdmin: false,
      preview: false,
      telegramUserId: String(user.id),
    };
  }
  const preview = allowDeskWithoutTelegram();
  return { isAdmin: preview, preview, telegramUserId: "" };
}

export function assertAdmin(initData: string): Session {
  const session = resolveSession(initData);
  if (!session.isAdmin) {
    const error = new Error("forbidden");
    error.name = "ForbiddenError";
    throw error;
  }
  return session;
}

function esc(value: string): string {
  return value
    .replaceAll("&", "\u0026amp;")
    .replaceAll("<", "\u0026lt;")
    .replaceAll(">", "\u0026gt;");
}

export function formatLeadMessage(lead: Lead, origin: string): string {
  const listing = lead.listingId ? listingById(lead.listingId) : undefined;
  const objectLine = listing
    ? listing.title
    : lead.listingId
      ? lead.listingId
      : "подбор агента";
  const dates = [
    lead.checkIn ? `заезд ${formatCheckIn(lead.checkIn)}` : "",
    lead.duration ? durationDisplay(lead.duration) : "",
  ]
    .filter(Boolean)
    .join(", ");

  const lines = [
    `<b>Новая заявка</b>`,
    `${esc(stayLabel(lead.stay))} · ${esc(typeLabel(lead.propertyType))}`,
    `Объект: ${esc(objectLine)}`,
    `Район: ${esc(lead.district || "не указан")}`,
    `Бюджет: ${esc(budgetDisplay(lead))}`,
  ];
  if (dates) lines.push(`Даты: ${esc(dates)}`);
  if (lead.rooms && lead.propertyType !== "office") {
    lines.push(`Комнаты: ${esc(roomsLabel(lead.rooms))}`);
  }
  if (lead.guests) lines.push(`Человек: ${esc(lead.guests)}`);
  if (lead.pets) lines.push(`Животные: ${esc(petsLabel(lead.pets))}`);
  if (lead.propertyType === "office") {
    if (lead.officePeople) lines.push(`Офис на: ${esc(lead.officePeople)}`);
    if (lead.legalAddress) lines.push(`Юр. адрес: ${esc(legalLabel(lead.legalAddress))}`);
  }
  lines.push("");
  lines.push(`Имя: ${esc(lead.name)}`);
  lines.push(`Телефон: ${esc(lead.phone)}`);
  if (lead.comment) lines.push(`Комментарий: ${esc(lead.comment)}`);
  lines.push("");
  lines.push(`#${lead.id}`);
  const app = httpsAppUrl(origin);
  if (app) lines.push(`<a href="${app}/riel/admin/${lead.id}">Открыть в админке</a>`);
  return lines.join("\n");
}

async function telegramApi(method: string, payload: unknown): Promise<TelegramResult> {
  const token = botToken();
  if (!token) return { ok: false, description: "no_token" };
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await response.json().catch(() => ({ ok: false }))) as TelegramResult;
    if (!json.ok) {
      console.error("[riel] telegram", method, json.description ?? json);
    }
    return json;
  } catch (error) {
    console.error("[riel] telegram", method, error);
    return { ok: false, description: "network" };
  }
}

export async function notifyAdmin(lead: Lead, origin: string): Promise<TelegramResult> {
  const { notifyLead } = await import("@/lib/telegram/notify");
  await notifyLead({ demo: "riel", text: formatLeadMessage(lead, origin).replace(/<[^>]+>/g, "") });
  return { ok: true };
  if (!hasBotToken()) {
    console.error("[riel] notify skipped: TELEGRAM_BOT_TOKEN is not set");
    return { ok: false, description: "no_token" };
  }
  const text = formatLeadMessage(lead, origin);
  const payload = {
    chat_id: getAdminChatId(),
    text,
    parse_mode: "HTML" as const,
    disable_web_page_preview: true,
  };
  let result = await telegramApi("sendMessage", payload);
  if (!result.ok) {
    result = await telegramApi("sendMessage", {
      chat_id: getAdminChatId(),
      text: text.replace(/<[^>]+>/g, ""),
      disable_web_page_preview: true,
    });
  }
  if (result.ok) {
    console.info("[riel] notify admin ok", lead.id);
  } else {
    console.error("[riel] notify admin failed", result.description);
  }
  const https = httpsAppUrl(origin);
  if (https) /* setWebhook removed */
  return result;
}

export async function sendStart(chatId: number, origin: string): Promise<void> {
  const url = httpsAppUrl(origin);
  const keyboard = url
    ? {
        keyboard: [[{ text: copy.startButton, web_app: { url } }]],
        resize_keyboard: true,
      }
    : { remove_keyboard: true };

  await telegramApi("sendMessage", {
    chat_id: chatId,
    text: copy.startText,
    reply_markup: keyboard,
  });
  await telegramApi("setMyCommands", { commands: [] });
  if (url) {
    /* setChatMenuButton removed */
    /* setWebhook removed */
  }
}

export async function setWebhook(requestUrl: string): Promise<unknown> {
  return { ok: true };

  const origin = resolveAppUrl(requestUrl);
  if (!origin.startsWith("https://") || !hasBotToken()) {
    return { ok: false, reason: "no_https_or_token" };
  }
  const webhookUrl = `${origin}/api/telegram/webhook`;
  return { ok: true };
}

export type TelegramUpdate = {
  message?: {
    chat: { id: number };
    text?: string;
    from?: { id: number };
  };
};

export async function handleTelegramUpdate(
  update: TelegramUpdate,
  origin: string,
): Promise<void> {
  const text = update.message?.text ?? "";
  const chatId = update.message?.chat.id;
  if (!chatId) return;
  if (text === "/start" || text.startsWith("/start ")) {
    await sendStart(chatId, origin);
  }
}
