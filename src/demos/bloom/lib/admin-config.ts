import { getAdminChatId, isAdminTelegramId } from "@/lib/telegram/env";
/**
 * Telegram user IDs of shop admins.
 * Add numeric IDs as strings. Inside the Mini App the ID is read from
 * Telegram.WebApp.initData — nobody else sees the admin UI.
 */

export function isAdminId(userId: string): boolean {
  return isAdminTelegramId(userId);
}
