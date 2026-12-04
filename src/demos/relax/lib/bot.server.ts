import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { FALLBACK_BOT_TOKEN } from "./notify.server";

const START_RE = /^\/start(?:@\w+)?(?:\s|$)/;
const CAPTION =
  "Relax\nМассажная студия\nОбщий, расслабляющий, антицеллюлитный и комплексные программы.\nЗапись за пару минут: услуга, короткий опрос и время.";
const BUTTON = "Записаться";
export const DEFAULT_WEBAPP_URL = "";

type TelegramMessage = {
  chat?: { id?: number; type?: string };
  text?: string;
};

export type TelegramUpdate = {
  update_id?: number;
  message?: TelegramMessage;
};

function botToken(): string {
  const env =
    typeof process !== "undefined" ? process.env.TELEGRAM_BOT_TOKEN?.trim() : "";
  return env || FALLBACK_BOT_TOKEN;
}

function apiUrl(method: string): string {
  return `https://api.telegram.org/bot${botToken()}/${method}`;
}

export function webhookSecret(): string {
  return createHash("sha256").update(`relax:${botToken()}`).digest("hex").slice(0, 32);
}

export function resolveWebAppUrl(request?: Request | null): string | null {
  const env =
    process.env.TELEGRAM_WEBAPP_URL?.trim() ||
    process.env.MINI_APP_URL?.trim() ||
    "";
  if (env) return env.replace(/\/$/, "");

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return vercelProd.startsWith("http")
      ? vercelProd.replace(/\/$/, "")
      : `https://${vercelProd.replace(/\/$/, "")}`;
  }
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) {
    return vercel.startsWith("http")
      ? vercel.replace(/\/$/, "")
      : `https://${vercel.replace(/\/$/, "")}`;
  }

  if (!request) return null;
  const forwarded = request.headers.get("x-forwarded-host");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  const host = (forwarded || request.headers.get("host") || "").split(",")[0]?.trim();
  if (!host) return null;
  if (
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.startsWith("[::1]")
  ) {
    return null;
  }
  return `${proto}://${host}`;
}

export async function resolveAppUrl(request?: Request | null): Promise<string> {
  const fromEnv = resolveWebAppUrl(request);
  if (fromEnv) return fromEnv;
  try {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ value: string }>`
      select value from relax_studio_settings where key = ${"webapp_url"}
    `;
    const value = rows[0]?.value?.trim();
    if (value) return value.replace(/\/$/, "");
  } catch {
    // fall through
  }
  try {
    const res = await fetch(apiUrl("getChatMenuButton"));
    const body = (await res.json()) as {
      ok?: boolean;
      result?: { web_app?: { url?: string } };
    };
    const menuUrl = body.result?.web_app?.url?.trim();
    if (menuUrl) return menuUrl.replace(/\/$/, "");
  } catch {
    // fall through
  }
  return DEFAULT_WEBAPP_URL;
}

function markup(appUrl: string) {
  return {
    inline_keyboard: [[{ text: BUTTON, web_app: { url: appUrl } }]],
  };
}

async function readHero(): Promise<Buffer | null> {
  const candidates = [
    join(process.cwd(), "public/demos/relax/hero.jpg"),
    join(process.cwd(), "hero.jpg"),
    "/workspace/public/demos/relax/hero.jpg",
  ];
  for (const path of candidates) {
    try {
      return await readFile(path);
    } catch {
      // try next
    }
  }
  return null;
}

async function telegramJson(
  method: string,
  payload: Record<string, unknown>,
): Promise<{ ok: boolean; description?: string }> {
  try {
    const res = await fetch(apiUrl(method), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return (await res.json()) as { ok: boolean; description?: string };
  } catch (err) {
    console.error(`[bot] ${method} failed`, err);
    return { ok: false };
  }
}

export async function sendStartMessage(
  chatId: number,
  appUrl: string | null,
): Promise<boolean> {
  const url = (appUrl || DEFAULT_WEBAPP_URL).replace(/\/$/, "");
  const keyboard = markup(url);
  const bytes = await readHero();

  if (bytes) {
    try {
      const form = new FormData();
      form.append("chat_id", String(chatId));
      form.append(
        "photo",
        new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }),
        "relax.jpg",
      );
      form.append("caption", CAPTION);
      form.append("reply_markup", JSON.stringify(keyboard));
      const uploaded = await fetch(apiUrl("sendPhoto"), {
        method: "POST",
        body: form,
      });
      const uploadedBody = (await uploaded.json()) as {
        ok?: boolean;
        description?: string;
      };
      if (uploadedBody.ok) return true;
      console.error("[bot] sendPhoto multipart", uploadedBody.description);
    } catch (err) {
      console.error("[bot] sendPhoto multipart threw", err);
    }
  }

  const byUrl = await telegramJson("sendPhoto", {
    chat_id: chatId,
    photo: `${url}/demos/relax/hero.jpg`,
    caption: CAPTION,
    reply_markup: keyboard,
  });
  if (byUrl.ok) return true;
  console.error("[bot] sendPhoto url", byUrl.description);

  const text = await telegramJson("sendMessage", {
    chat_id: chatId,
    text: CAPTION,
    reply_markup: keyboard,
  });
  if (text.ok) return true;
  console.error("[bot] sendMessage fallback", text.description);
  return false;
}

export async function handleTelegramUpdate(
  update: TelegramUpdate,
  appUrl: string | null,
): Promise<void> {
  const message = update.message;
  const text = message?.text?.trim() ?? "";
  const chatId = message?.chat?.id;
  if (!chatId || message?.chat?.type !== "private") return;
  if (!START_RE.test(text)) return;
  const origin = appUrl || (await resolveAppUrl(null));
  const ok = await sendStartMessage(chatId, origin);
  if (!ok) console.error("[bot] /start failed for", chatId);
}

export async function ensureWebhook(origin: string): Promise<boolean> {
  return false;

  const url = `${origin.replace(/\/$/, "")}/api/telegram`;
  try {
    const res = new Response(JSON.stringify({ ok: true }));
    const body = (await res.json()) as { ok?: boolean };
    return Boolean(body.ok);
  } catch {
    return false;
  }
}
