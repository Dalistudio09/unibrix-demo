import { getAdminChatId, isAdminTelegramId } from "@/lib/telegram/env";
import {
  LAST_VISIT_LABEL,
  PATIENT_LABEL,
  PREGNANCY_LABEL,
  URGENCY_LABEL,
  YES_NO_LABEL,
  durationLabel,
  formatKzt,
} from "./catalog";

export type NotifyBooking = {
  code: string;
  serviceName: string;
  durationMin: number;
  price: number | null;
  doctorName: string;
  patientKind: string;
  childAge: number | null;
  urgency: string;
  clientName: string;
  phone: string;
  visitDate: string;
  visitTime: string;
  concern: string;
  allergy: string;
  allergyDetail: string;
  pregnancy: string;
  lastVisit: string;
  hasXray: string;
};

function priceLine(price: number | null): string {
  return price == null ? "стоимость после осмотра" : formatKzt(price);
}

function patientLine(kind: string, age: number | null): string {
  const base = PATIENT_LABEL[kind] ?? kind;
  if (kind === "child" && age != null) return `${base}, ${age} лет`;
  return base;
}

export function buildBookingMessage(b: NotifyBooking): string {
  const allergy =
    b.allergy === "yes"
      ? `да${b.allergyDetail.trim() ? ` — ${b.allergyDetail.trim()}` : ""}`
      : (YES_NO_LABEL[b.allergy] ?? b.allergy);

  return [
    `Новая запись #${b.code}`,
    `Dent · стоматология`,
    ``,
    `Услуга: ${b.serviceName}`,
    `Длительность: ${durationLabel(b.durationMin)}`,
    `Цена: ${priceLine(b.price)}`,
    `Врач: ${b.doctorName}`,
    `Пациент: ${patientLine(b.patientKind, b.childAge)}`,
    `Дата и время: ${b.visitDate} ${b.visitTime}`,
    `Срочность: ${URGENCY_LABEL[b.urgency] ?? b.urgency}`,
    `Имя: ${b.clientName}`,
    `Телефон: ${b.phone}`,
    ``,
    `Опрос:`,
    `• Что беспокоит: ${b.concern.trim() || "—"}`,
    `• Аллергия на анестезию / лекарства: ${allergy}`,
    `• Беременность: ${PREGNANCY_LABEL[b.pregnancy] ?? b.pregnancy}`,
    `• Последний визит: ${LAST_VISIT_LABEL[b.lastVisit] ?? b.lastVisit}`,
    `• Есть снимок: ${YES_NO_LABEL[b.hasXray] ?? b.hasXray}`,
    ``,
    `Это запись, не диагноз.`,
  ].join("\n");
}

export async function notifyAdmin(booking: NotifyBooking): Promise<boolean> {
  const { notifyLead } = await import("@/lib/telegram/notify");
  await notifyLead({ demo: "dent", text: buildBookingMessage(booking) });
  return true;
  const { getBotToken } = await import("./bot.server");
  const token = getBotToken();
  if (!token) return false;
  const text = buildBookingMessage(booking);
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: getAdminChatId(),
        text,
      }),
    });
    if (!res.ok) return false;
    const body = (await res.json()) as { ok?: boolean };
    return Boolean(body.ok);
  } catch {
    return false;
  }
}
