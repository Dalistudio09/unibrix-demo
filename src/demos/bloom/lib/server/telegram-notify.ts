import { getAdminChatId, isAdminTelegramId } from "@/lib/telegram/env";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { formatOrderNumber, formatPrice } from "@/demos/bloom/lib/format";
import type { Order } from "@/demos/bloom/lib/types";

function botToken(): string {
  return String(process.env.TELEGRAM_BOT_TOKEN || "").trim();
}

function dash(value: string): string {
  const t = value.trim();
  return t || "—";
}

export function formatNewOrderMessage(order: Order): string {
  const delivery = order.deliveryType === "pickup" ? "Самовывоз" : "Доставка";
  const items = order.items
    .map((item) => `${item.name} ×${item.qty} — ${formatPrice(item.price * item.qty)}`)
    .join("\n");
  return [
    `Новый заказ #${formatOrderNumber(order.id)}`,
    `Имя: ${order.customerName}`,
    `Телефон: ${order.phone}`,
    `Способ получения: ${delivery}`,
    `Дата/время: ${order.deliveryDate}`,
    `Адрес: ${dash(order.address)}`,
    `Текст открытки: ${dash(order.postcardText)}`,
    `Комментарий: ${dash(order.comment)}`,
    "Состав заказа:",
    items || "—",
    `Сумма: ${formatPrice(order.total)}`,
    "Статус: новый",
  ].join("\n");
}

export async function notifyAdminsNewOrder(order: Order): Promise<void> {
  const { notifyLead } = await import("@/lib/telegram/notify");
  await notifyLead({ demo: "bloom", text: formatNewOrderMessage(order) });
  return;
  const token = botToken();
  if (!token) {
    console.error("[bloom] telegram notify skipped: no bot token");
    return;
  }
  if (!getAdminChatId()) return;
  const text = formatNewOrderMessage(order);
  await Promise.all(
    [getAdminChatId()].filter(Boolean).map(async (chatId) => {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
        signal: AbortSignal.timeout(8000),
      });
      const data = (await res.json()) as { ok?: boolean; description?: string };
      if (!data.ok) {
        console.error("[bloom] telegram notify failed", chatId, data.description);
      }
    }),
  );
}
