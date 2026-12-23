import { getNiche } from "@/content/site";
import { DEMOS } from "@/demos/config";
import { getAdminChatId, getBotToken } from "./env";

export const LEAD_FAIL =
  "Не удалось отправить. Напишите в Telegram";

export async function notifyLead(input: {
  demo: string;
  text: string;
}): Promise<{ ok: boolean; error?: string }> {
  const token = getBotToken();
  const chatId = getAdminChatId();
  if (!token || !chatId) {
    console.error("[unibrix] notify skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_ADMIN_CHAT_ID is empty");
    return { ok: false, error: LEAD_FAIL };
  }
  const niche = getNiche(input.demo);
  const meta = DEMOS.find((demo) => demo.slug === input.demo);
  const title = niche
    ? `Новая заявка: ${niche.title}`
    : meta
      ? `Новая заявка из ${meta.name} (${meta.niche})`
      : input.demo === "unibrix"
        ? "Новая заявка из Unibrix Mini App"
        : `Новая заявка из ${input.demo}`;
  try {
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
    if (!response.ok || !data.ok) {
      console.error("[unibrix] notify failed", input.demo, data.description);
      return { ok: false, error: LEAD_FAIL };
    }
    return { ok: true };
  } catch (error) {
    console.error("[unibrix] notify failed", input.demo, error instanceof Error ? error.message : "network");
    return { ok: false, error: LEAD_FAIL };
  }
}
