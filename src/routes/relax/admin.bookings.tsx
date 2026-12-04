import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/demos/relax/components/app-shell";
import { AdmissionBadge, StatusBadge } from "@/demos/relax/components/ui/badge";
import { Button } from "@/demos/relax/components/ui/button";
import { useTelegram } from "@/demos/relax/components/telegram-provider";
import {
  ANSWER_LABEL,
  QUESTION_SHORT,
  STATUS_LABEL,
  formatDuration,
  formatKzt,
} from "@/demos/relax/lib/catalog";
import { formatVisitDateLong } from "@/demos/relax/lib/format";
import {
  listAdminBookings,
  updateBookingStatus,
  type BookingRow,
} from "@/demos/relax/lib/studio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/relax/admin/bookings")({
  component: AdminBookings,
});

const STATUSES = ["new", "confirmed", "done", "cancelled"] as const;

function AdminBookings() {
  const { identity, isAdmin, ready } = useTelegram();
  const [rows, setRows] = useState<BookingRow[] | null>(null);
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

  if (ready && !isAdmin) {
    return (
      <AppShell title="Записи" backTo="/relax">
        <p className="text-muted">Нет доступа.</p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Записи" backTo="/relax/admin">
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {rows == null ? (
        <p className="text-sm text-muted">Загружаем…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted">Заявок пока нет.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((b) => (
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
  const when = useMemo(() => {
    if (b.visitDate && b.visitTime) {
      return `${formatVisitDateLong(b.visitDate)} · ${b.visitTime}`;
    }
    return "без слота";
  }, [b.visitDate, b.visitTime]);

  return (
    <article className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
      <button type="button" onClick={onToggle} className="w-full text-left">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-subtle tabular-nums">#{b.code}</p>
            <h2 className="mt-1 font-display text-lg font-medium leading-snug">
              {b.serviceName}
            </h2>
            <p className="mt-1 text-sm text-muted">{when}</p>
            <p className="mt-1 text-sm text-fg">
              {b.clientName} · {b.phone}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <StatusBadge status={b.status} />
            <AdmissionBadge admission={b.admission} />
          </div>
        </div>
      </button>

      {open ? (
        <div className="mt-4 border-t border-border pt-4">
          <p className="text-sm text-muted">
            {formatDuration(b.durationMin) ? `${formatDuration(b.durationMin)} · ` : ""}
            {formatKzt(b.price)}
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            {b.intakeAnswers.map((a) => (
              <li key={a.id} className="flex justify-between gap-3">
                <span className="text-muted">{QUESTION_SHORT[a.id] ?? a.id}</span>
                <span>{ANSWER_LABEL[a.answer]}</span>
              </li>
            ))}
          </ul>
          {b.intakeComment ? (
            <p className="mt-3 text-sm leading-relaxed">
              <span className="text-muted">Самочувствие: </span>
              {b.intakeComment}
            </p>
          ) : null}
          {b.comment ? (
            <p className="mt-2 text-sm leading-relaxed">
              <span className="text-muted">Комментарий: </span>
              {b.comment}
            </p>
          ) : null}

          <p className="mt-4 text-xs font-medium tracking-wide text-muted uppercase">
            Статус
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {STATUSES.map((status) => (
              <Button
                key={status}
                size="sm"
                variant={b.status === status ? "primary" : "outline"}
                disabled={pending}
                className={cn("w-auto")}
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
