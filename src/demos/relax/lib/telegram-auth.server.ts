import { getAdminChatId, isAdminTelegramId } from "@/lib/telegram/env";
import { createHmac } from "node:crypto";
import type { IdentityPayload } from "./telegram";

export type Identity = {
  telegramUserId: string;
  isAdmin: boolean;
};

function parseInitDataUser(initData: string): { id: number } | null {
  try {
    const params = new URLSearchParams(initData);
    const raw = params.get("user");
    if (!raw) return null;
    const user = JSON.parse(raw) as { id?: number };
    if (!user.id) return null;
    return { id: user.id };
  } catch {
    return null;
  }
}

export function verifyTelegramInitData(initData: string, botToken: string): boolean {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return false;
  params.delete("hash");
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const check = createHmac("sha256", secret).update(dataCheckString).digest("hex");
  return check === hash;
}

export function resolveIdentity(
  payload: IdentityPayload,
  botToken: string | null,
): Identity {
  const parsed = payload.initData ? parseInitDataUser(payload.initData) : null;
  const verified =
    Boolean(payload.initData && botToken) &&
    verifyTelegramInitData(payload.initData, botToken ?? "");

  const telegramUserId = String(
    (verified && parsed?.id) || parsed?.id || payload.telegramUserId || "guest",
  ).trim();
  if (!telegramUserId) throw new Error("Нет пользователя.");

  return {
    telegramUserId,
    isAdmin: isAdminTelegramId(telegramUserId),
  };
}

export function requireAdmin(identity: Identity) {
  if (!identity.isAdmin) {
    throw new Error("Нет доступа.");
  }
}
