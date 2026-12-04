export function getBotToken(): string {
  const value =
    typeof process === "undefined" ? "" : process.env.TELEGRAM_BOT_TOKEN;
  return typeof value === "string" ? value.trim() : "";
}

export function getAdminChatId(): string {
  if (typeof process === "undefined") return "";
  const dotted = process.env.TELEGRAM_ADMIN_CHAT_ID;
  const indexed = process.env["TELEGRAM_ADMIN_CHAT_ID"];
  const value = (typeof dotted === "string" && dotted) || indexed || "";
  return value.trim();
}

export function getWebAppUrl(): string {
  const value =
    typeof process === "undefined" ? "" : process.env.TELEGRAM_WEBAPP_URL;
  return typeof value === "string" ? value.trim().replace(/\/$/, "") : "";
}

export function isAdminTelegramId(id: string | number | null | undefined): boolean {
  const admin = getAdminChatId();
  if (!admin || id === null || id === undefined || id === "") return false;
  return String(id) === admin;
}
