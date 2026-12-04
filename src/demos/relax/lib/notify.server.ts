import { getAdminChatId, isAdminTelegramId } from "@/lib/telegram/env";
import {
  ADMISSION_COLOR_LABEL,
  ANSWER_LABEL,
  QUESTION_SHORT,
  formatDuration,
  formatKzt,
  type Admission,
  type Answer,
} from "./catalog";

export const FALLBACK_BOT_TOKEN = "";

function activeToken(token: string | null): string | null {
  const fromArg = token?.trim();
  if (fromArg) return fromArg;
  const fromEnv =
    typeof process !== "undefined" ? process.env["TELEGRAM_BOT_TOKEN"]?.trim() : "";
  if (fromEnv) return fromEnv;
  return FALLBACK_BOT_TOKEN;
}

export type NotifyBooking = {
  code: string;
  serviceName: string;
  durationMin: number | null;
  price: number;
  clientName: string;
  phone: string;
  visitDate: string | null;
  visitTime: string | null;
  admission: Admission;
  answers: { id: string; answer: Answer }[];
  intakeComment: string;
  comment: string;
};

function buildMessage(b: NotifyBooking): string {
  const when =
    b.visitDate && b.visitTime
      ? `${b.visitDate} ${b.visitTime}`
      : "нужно подтвердить мастеру";
  const duration = formatDuration(b.durationMin) ?? "—";
  const answers = b.answers
    .map((a) => `• ${QUESTION_SHORT[a.id] ?? a.id}: ${ANSWER_LABEL[a.answer]}`)
    .join("\n");
  const intake = b.intakeComment.trim() || "—";
  const comment = b.comment.trim() || "—";

  return [
    `Новая запись #${b.code}`,
    `Услуга: ${b.serviceName}`,
    `Длительность: ${duration}`,
    `Цена: ${formatKzt(b.price)}`,
    `Имя: ${b.clientName}`,
    `Телефон: ${b.phone}`,
    `Дата и время: ${when}`,
    `Статус допуска: ${ADMISSION_COLOR_LABEL[b.admission]}`,
    `Краткие ответы опросника:`,
    answers || "—",
    `Комментарий к самочувствию: ${intake}`,
    `Комментарий: ${comment}`,
  ].join("\n");
}

export async function notifyAdmin(
  token: string | null,
  booking: NotifyBooking,
): Promise<boolean> {
  void token;
  const { notifyLead } = await import("@/lib/telegram/notify");
  await notifyLead({ demo: "relax", text: buildMessage(booking) });
  return true;
  const useToken = activeToken(token);
  if (!useToken) return false;
  const text = buildMessage(booking);
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${useToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: getAdminChatId(),
          text,
        }),
      },
    );
    if (!res.ok) return false;
    const body = (await res.json()) as { ok?: boolean };
    return Boolean(body.ok);
  } catch {
    return false;
  }
}
