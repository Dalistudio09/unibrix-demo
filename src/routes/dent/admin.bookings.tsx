import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/demos/dent/components/app-shell";
import { StatusBadge, UrgencyBadge } from "@/demos/dent/components/ui/badge";
import { Button } from "@/demos/dent/components/ui/button";
import { useTelegram } from "@/demos/dent/components/telegram-provider";
import {
  LAST_VISIT_LABEL,
  PATIENT_LABEL,
  PREGNANCY_LABEL,
  STATUS_LABEL,
  YES_NO_LABEL,
  durationLabel,
  getService,
  priceLabel,
} from "@/demos/dent/lib/catalog";
import { formatVisitDateLong } from "@/demos/dent/lib/format";
import { listAdminBookings, updateBookingStatus, type BookingRow } from "@/demos/dent/lib/clinic";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dent/admin/bookings")({
  component: AdminBookings,
});

const STATUSES = ["new", "confirmed", "visit", "cancelled"] as const;

function AdminBookings() {
  const { identity, isAdmin, ready } = useTelegram();
  const [rows, setRows] = useState<BookingRow[] | null>(null);
  const [filter, setFilter] = useState<(typeof STATUSES)[number] | "all">("all");
  const [openId, setOpenId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function reload() {
    const list = await listAdminBookings({ data: { identity } });
    setRows(list);
  }

  useEffect(() => {
    if (!ready || !isAdmin) return;
    reload().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Нет доступа.");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, isAdmin, identity]);

  const visible = useMemo(() => {
    if (!rows) return [];
    if (filter === "all") return rows;
    return rows.filter((b) => b.status === filter);
  }, [rows, filter]);

  if (ready && !isAdmin) {
    return (
      <AppShell title="Записи" backTo="/dent">
        <p className="text-muted">Нет доступа.</p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Записи" backTo="/dent/admin">
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "choice btn-press h-9 rounded-full px-3 text-xs font-medium",
            filter === "all" && "choice-on",
          )}
        >
          все
        </button>
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={cn(
              "choice btn-press h-9 rounded-full px-3 text-xs font-medium",
              filter === status && "choice-on",
            )}
          >
            {STATUS_LABEL[status]}
          </button>
        ))}
      </div>
      {rows == null ? (
        <p className="text-sm text-muted">Загружаем…</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-muted">Заявок пока нет.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              open={openId === b.id}
              onToggle={() => setOpenId((id) => (id === b.id ? null : b.id))}
              onStatus={async (status) => {
                await updateBookingStatus({
                  data: { identity, id: b.id, status },
                });
                await reload();
              }}
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}

function BookingCard({
  booking: b,
  open,
  onToggle,
  onStatus,
}: {
  booking: BookingRow;
  open: boolean;
  onToggle: () => void;
  onStatus: (status: (typeof STATUSES)[number]) => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  const service = getService(b.serviceId);
  const patient =
    b.patientKind === "child" && b.childAge != null
      ? `${PATIENT_LABEL.child}, ${b.childAge} лет`
      : PATIENT_LABEL[b.patientKind];

  return (
    <article className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
      <button type="button" onClick={onToggle} className="w-full text-left">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-subtle tabular-nums">#{b.code}</p>
            <h2 className="mt-1 font-display text-lg font-medium leading-snug">
              {b.serviceName}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {formatVisitDateLong(b.visitDate)} · {b.visitTime} · {b.doctorName}
            </p>
            <p className="mt-1 text-sm text-fg">
              {b.clientName} · {b.phone}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <StatusBadge status={b.status} />
            <UrgencyBadge urgency={b.urgency} />
          </div>
        </div>
      </button>

      {open ? (
        <div className="mt-4 border-t border-border pt-4 text-sm">
          <p className="text-muted">
            {durationLabel(b.durationMin)} ·{" "}
            {service ? priceLabel(service) : "стоимость после осмотра"}
          </p>
          <p className="mt-2">Пациент: {patient}</p>
          <ul className="mt-3 space-y-1">
            <li className="flex justify-between gap-3">
              <span className="text-muted">Что беспокоит</span>
              <span className="max-w-[60%] text-right">{b.concern || "—"}</span>
            </li>
            <li className="flex justify-between gap-3">
              <span className="text-muted">Аллергия</span>
              <span className="max-w-[60%] text-right">
                {b.allergy === "yes"
                  ? `да${b.allergyDetail ? ` — ${b.allergyDetail}` : ""}`
                  : YES_NO_LABEL[b.allergy]}
              </span>
            </li>
            <li className="flex justify-between gap-3">
              <span className="text-muted">Беременность</span>
              <span>{PREGNANCY_LABEL[b.pregnancy]}</span>
            </li>
            <li className="flex justify-between gap-3">
              <span className="text-muted">Последний визит</span>
              <span>{LAST_VISIT_LABEL[b.lastVisit]}</span>
            </li>
            <li className="flex justify-between gap-3">
              <span className="text-muted">Снимок</span>
              <span>{YES_NO_LABEL[b.hasXray]}</span>
            </li>
          </ul>

          <p className="mt-4 text-xs font-medium tracking-wide text-muted uppercase">Статус</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {STATUSES.map((status) => (
              <Button
                key={status}
                size="sm"
                variant={b.status === status ? "primary" : "outline"}
                disabled={pending}
                className="w-auto"
                onClick={async () => {
                  setPending(true);
                  try {
                    await onStatus(status);
                  } finally {
                    setPending(false);
                  }
                }}
              >
                {STATUS_LABEL[status]}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}
