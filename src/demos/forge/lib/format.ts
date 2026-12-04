import { content } from "./content";

const STUDIO_TZ = "Asia/Almaty";

const MONTHS_RU = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

const WEEKDAYS_RU = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function part(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
) {
  return Number(parts.find((item) => item.type === type)?.value ?? "0");
}

export function studioNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: STUDIO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  return {
    year: part(parts, "year"),
    month: part(parts, "month"),
    day: part(parts, "day"),
    hour: part(parts, "hour"),
    minute: part(parts, "minute"),
  };
}

export function toIsoDate(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function formatPrice(tenge: number) {
  return `${tenge.toLocaleString("ru-RU")} ₸`;
}

export function formatDuration(min: number) {
  if (min < 60) return content.duration.minutes(min);
  const hours = Math.floor(min / 60);
  const rest = min % 60;
  return rest
    ? content.duration.mixed(hours, rest)
    : content.duration.hours(hours);
}

export function formatDateRu(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return `${day} ${MONTHS_RU[month - 1]}`;
}

export function formatDateTime(iso: string, time: string) {
  return `${formatDateRu(iso)}, ${time}`;
}

export function weekdayShort(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const utc = Date.UTC(year, month - 1, day);
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
  }).format(new Date(utc));
  const map: Record<string, string> = {
    Sun: "вс",
    Mon: "пн",
    Tue: "вт",
    Wed: "ср",
    Thu: "чт",
    Fri: "пт",
    Sat: "сб",
  };
  return map[weekday] ?? WEEKDAYS_RU[new Date(utc).getUTCDay()] ?? "";
}

export function dayNumber(iso: string) {
  return iso.split("-")[2]?.replace(/^0/, "") ?? iso;
}

export function upcomingDays(count = 14) {
  const now = studioNow();
  const start = Date.UTC(now.year, now.month - 1, now.day);
  const out: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const date = new Date(start + i * 86400000);
    out.push(
      toIsoDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()),
    );
  }
  return out;
}

export function isSlotPast(iso: string, time: string) {
  const now = studioNow();
  const today = toIsoDate(now.year, now.month, now.day);
  if (iso < today) return true;
  if (iso > today) return false;
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes <= now.hour * 60 + now.minute;
}

export function firstOpenDate(days: string[], slots: readonly string[]) {
  for (const iso of days) {
    if (slots.some((slot) => !isSlotPast(iso, slot))) return iso;
  }
  return days[0] ?? "";
}

export function phoneDigits(value: string) {
  return value.replace(/\D/g, "");
}

export function formatPhoneInput(value: string) {
  let digits = phoneDigits(value);
  if (!digits) return "";
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (!digits.startsWith("7")) digits = `7${digits}`;
  digits = digits.slice(0, 11);

  const rest = digits.slice(1);
  const a = rest.slice(0, 3);
  const b = rest.slice(3, 6);
  const c = rest.slice(6, 8);
  const d = rest.slice(8, 10);

  let out = "+7";
  if (a) out += ` (${a}`;
  if (a.length === 3) out += ")";
  if (b) out += ` ${b}`;
  if (c) out += `-${c}`;
  if (d) out += `-${d}`;
  return out;
}

export function isCompletePhone(value: string) {
  const digits = phoneDigits(formatPhoneInput(value));
  return digits.length === 11 && digits.startsWith("7");
}

export const PHONE_DISPLAY_MAX = 18;
