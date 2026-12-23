import { getBotToken, getWebAppUrl } from "./env";

const START_TEXT =
  "Unibrix — приложения, Telegram-боты и сайты для бизнеса. Запуск от 7 дней. Найдём решение под ваш бюджет и задачи.";
const OPEN_LABEL = "Открыть Mini App";

async function telegram(method: string, payload: Record<string, unknown>) {
  const token = getBotToken();
  if (!token) return { ok: false as const, description: "no token" };
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  return (await response.json()) as { ok?: boolean; description?: string };
}

export async function handleBotUpdate(update: {
  message?: { chat?: { id?: number }; text?: string };
}) {
  const text = update.message?.text?.trim() ?? "";
  const chatId = update.message?.chat?.id;
  if (!chatId) return;
  if (text !== "/start" && !text.startsWith("/start ") && !text.startsWith("/start@")) return;

  const appUrl = getWebAppUrl();
  const markup = appUrl
    ? {
        keyboard: [[{ text: OPEN_LABEL, web_app: { url: appUrl } }]],
        resize_keyboard: true,
      }
    : undefined;

  await telegram("sendMessage", {
    chat_id: chatId,
    text: START_TEXT,
    ...(markup ? { reply_markup: markup } : {}),
  });

  if (!appUrl) return;
  await telegram("setChatMenuButton", {
    menu_button: {
      type: "web_app",
      text: OPEN_LABEL,
      web_app: { url: appUrl },
    },
  });
}
