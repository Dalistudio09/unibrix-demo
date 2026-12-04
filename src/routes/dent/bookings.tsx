import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/demos/dent/components/app-shell";
import { buttonVariants } from "@/demos/dent/components/ui/button";
import { StatusBadge, UrgencyBadge } from "@/demos/dent/components/ui/badge";
import { durationLabel, getService, priceLabel } from "@/demos/dent/lib/catalog";
import { formatVisitDateLong } from "@/demos/dent/lib/format";
import { listMyBookings, type BookingRow } from "@/demos/dent/lib/clinic";
import { useTelegram } from "@/demos/dent/components/telegram-provider";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dent/bookings")({
  component: MyBookings,
});

function MyBookings() {
  const { identity, ready } = useTelegram();
  const [rows, setRows] = useState<BookingRow[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    listMyBookings({ data: { identity } })
      .then(setRows)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Не получилось загрузить записи.");
        setRows([]);
      });
  }, [ready, identity]);

  return (
    <AppShell title="Мои записи" backTo="/dent">
      {error ? <p className="mb-4 text-sm text-danger">{error}</p> : null}
      {rows == null ? (
        <p className="text-sm text-muted">Загружаем…</p>
      ) : rows.length === 0 ? (
        <div>
          <p className="font-display text-2xl font-medium tracking-tight">Пока пусто</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Когда оставите заявку, она появится здесь — со статусом и номером.
          </p>
          <div className="mt-6">
            <Link to="/dent" className={cn(buttonVariants())}>
              Записаться
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((b) => {
            const service = getService(b.serviceId);
            return (
              <article
                key={b.id}
                className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-subtle tabular-nums">#{b.code}</p>
                    <h2 className="mt-1 font-display text-lg font-medium leading-snug">
                      {b.serviceName}
                    </h2>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <p className="mt-2 text-sm text-muted">
                  {durationLabel(b.durationMin)} ·{" "}
                  {service ? priceLabel(service) : "стоимость после осмотра"}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {b.doctorName} · {formatVisitDateLong(b.visitDate)} · {b.visitTime}
                </p>
                <div className="mt-3">
                  <UrgencyBadge urgency={b.urgency} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
