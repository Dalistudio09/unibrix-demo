import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { ORDER_STATUSES, type OrderStatus } from "./types";

export function formatPrice(tenge: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(tenge)} ₸`;
}

export function formatOrderNumber(id: number): string {
  return `BF-${id + 1000}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return format(d, "d MMMM, HH:mm", { locale: ru });
}

export function statusLabel(status: OrderStatus): string {
  return ORDER_STATUSES.find((s) => s.id === status)?.label ?? status;
}
