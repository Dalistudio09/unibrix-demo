import { STUDIO_TZ } from "./constants";

const WEEKDAYS = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
const MONTHS = [
  "янв",
  "фев",
  "мар",
  "апр",
  "мая",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

export function almatyParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: STUDIO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

export function todayYmd(): string {
  const p = almatyParts();
  return `${p.year}-${p.month}-${p.day}`;
}

export function nowHm(): string {
  const p = almatyParts();
  return `${p.hour}:${p.minute}`;
}

export function addDaysYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function formatVisitDate(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const wd = WEEKDAYS[dt.getUTCDay()];
  return `${wd}, ${d} ${MONTHS[m - 1]}`;
}

export function formatVisitDateLong(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function upcomingDays(count = 14): string[] {
  const start = todayYmd();
  return Array.from({ length: count }, (_, i) => addDaysYmd(start, i));
}

export function timeSlots(): string[] {
  const slots: string[] = [];
  for (let h = 10; h <= 20; h += 1) {
    slots.push(`${String(h).padStart(2, "0")}:00`);
    if (h < 20) slots.push(`${String(h).padStart(2, "0")}:30`);
  }
  return slots;
}

export function availableSlots(ymd: string): string[] {
  const all = timeSlots();
  if (ymd !== todayYmd()) return all;
  const now = nowHm();
  return all.filter((t) => t > now);
}

/** Kazakhstan mobile: +7 and 10 digits after it. Extra characters are dropped. */
export function kzPhoneDigits(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (digits.startsWith("7") && digits.length > 10) digits = digits.slice(1);
  return digits.slice(0, 10);
}

export function formatKzPhone(input: string): string {
  const digits = kzPhoneDigits(input);
  let out = "+7";
  if (digits.length > 0) out += ` ${digits.slice(0, 3)}`;
  if (digits.length > 3) out += ` ${digits.slice(3, 6)}`;
  if (digits.length > 6) out += ` ${digits.slice(6, 8)}`;
  if (digits.length > 8) out += ` ${digits.slice(8, 10)}`;
  return out;
}

export function isValidKzPhone(input: string): boolean {
  const digits = kzPhoneDigits(input);
  return digits.length === 10 && digits.startsWith("7");
}
