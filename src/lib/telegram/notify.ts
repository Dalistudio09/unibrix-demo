import { DEMOS } from "@/demos/config";
import { getAdminChatId, getBotToken } from "./env";

export async function notifyLead(input: { demo: string; text: string }): Promise<{ ok: boolean }> {
  const token = getBotToken();
  const chatId = getAdminChatId();
  if (!token || !chatId) {
    console.error("[unibrix] notify skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_ADMIN_CHAT_ID is empty");
    return { ok: false };
  }
  const meta = DEMOS.find((demo) => demo.slug === input.demo);
  const title = meta
    ? `Новая заявка из ${meta.name} (${meta.niche})`
    : `Новая заявка из ${input.demo}`;
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: `${title}\n${input.text}`,
      disable_web_page_preview: true,
    }),
  });
  const data = (await response.json().catch(() => ({ ok: false }))) as {
    ok?: boolean;
    description?: string;
  };
  if (!data.ok) {
    console.error("[unibrix] notify failed", input.demo, data.description);
  }
  return { ok: Boolean(data.ok) };
}
