import { format, isToday, isYesterday, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import {
  durationLabel,
  forkLabel,
  legalAddress,
  pets,
  propertyTypes,
  rooms,
  stays,
} from "./content";
import type { Lead, PropertyType, StayKind } from "./types";

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function formatPhoneMask(input: string): string {
  let digits = digitsOnly(input);
  if (digits.startsWith("8")) {
    digits = `7${digits.slice(1)}`;
  }
  if (digits.length === 10 || !digits.startsWith("7")) {
    digits = `7${digits}`;
  }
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

export function phoneToE164(masked: string): string {
  const digits = digitsOnly(masked);
  if (digits.length === 11 && digits.startsWith("7")) return `+${digits}`;
  return "";
}

export function isValidKzPhone(masked: string): boolean {
  return phoneToE164(masked).length === 12;
}

export function formatLeadWhen(iso: string): string {
  const date = iso.includes("T") ? parseISO(iso) : new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  if (isToday(date)) return `сегодня, ${format(date, "HH:mm")}`;
  if (isYesterday(date)) return `вчера, ${format(date, "HH:mm")}`;
  return format(date, "d MMM, HH:mm", { locale: ru });
}

export function formatCheckIn(value: string): string {
  if (!value) return "";
  const date = parseISO(value.length === 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return format(date, "d MMM yyyy", { locale: ru });
}

export function budgetDisplay(lead: Pick<Lead, "budget">): string {
  if (!lead.budget) return "—";
  return forkLabel[lead.budget] ?? lead.budget;
}

export function typeLabel(type: string): string {
  return propertyTypes[type as PropertyType] ?? type;
}

export function roomsLabel(value: string): string {
  return rooms[value] ?? value;
}

export function stayLabel(value: string): string {
  return stays[value as StayKind]?.label ?? value;
}

export function durationDisplay(value: string): string {
  return durationLabel[value] ?? value;
}

export function petsLabel(value: string): string {
  return pets[value] ?? value;
}

export function legalLabel(value: string): string {
  return legalAddress[value] ?? value;
}
