export function telegramBotToken(): string | undefined {
  const fromEnv = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (fromEnv) return fromEnv;
  return undefined;
}

export function isPublicHttpsOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return false;
    return true;
  } catch {
    return false;
  }
}

export function canUseTelegramWebhook(origin: string): boolean {
  return isPublicHttpsOrigin(origin);
}
