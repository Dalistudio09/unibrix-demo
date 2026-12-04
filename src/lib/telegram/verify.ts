import { createHmac, timingSafeEqual } from "node:crypto";

export type TelegramInitUser = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
};

/** HMAC check of Telegram.WebApp.initData. Returns the user or null. */
export function verifyInitData(
  initData: string,
  botToken: string,
  maxAgeSec = 60 * 60 * 24,
): TelegramInitUser | null {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");
  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const digest = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");
  const left = Buffer.from(digest, "hex");
  const right = Buffer.from(hash, "hex");
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  const authDate = Number(params.get("auth_date") ?? "0");
  if (authDate && Date.now() / 1000 - authDate > maxAgeSec) return null;
  const raw = params.get("user");
  if (!raw) return null;
  try {
    const user = JSON.parse(raw) as TelegramInitUser;
    if (typeof user.id !== "number") return null;
    return user;
  } catch {
    return null;
  }
}
