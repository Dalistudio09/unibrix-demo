import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/demos/dent/components/app-shell";
import { buttonVariants } from "@/demos/dent/components/ui/button";
import { StatusBadge, UrgencyBadge } from "@/demos/dent/components/ui/badge";
import { useTelegram } from "@/demos/dent/components/telegram-provider";
import { listAdminBookings, type BookingRow } from "@/demos/dent/lib/clinic";
import { formatVisitDateLong } from "@/demos/dent/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dent/admin/")({
  component: AdminHome,
});

function AdminHome() {
  const { identity, isAdmin, ready } = useTelegram();
  const [rows, setRows] = useState<BookingRow[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready || !isAdmin) return;
    listAdminBookings({ data: { identity } })
      .then(setRows)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Нет доступа.");
      });
  }, [ready, isAdmin, identity]);

  const summary = useMemo(() => {
    const all = rows ?? [];
    return {
      newCount: all.filter((b) => b.status === "new").length,
      painCount: all.filter((b) => b.status === "new" && b.urgency === "pain").length,
      newest: all.filter((b) => b.status === "new").slice(0, 8),
    };
  }, [rows]);

  if (ready && !isAdmin) {
    return (
      <AppShell title="Админка" backTo="/dent">
        <p className="text-muted">Нет доступа.</p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Админка" backTo="/dent">
      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
          <p className="text-sm text-muted">Новые</p>
          <p className="mt-1 font-display text-3xl tabular-nums">{rows ? summary.newCount : "—"}</p>
        </div>
        <div className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
          <p className="text-sm text-muted">Болит сейчас</p>
          <p className="mt-1 font-display text-3xl tabular-nums">{rows ? summary.painCount : "—"}</p>
        </div>
      </div>

      <div className="mt-6">
        <Link to="/dent/admin/bookings" className={cn(buttonVariants())}>
          Все записи
        </Link>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-xl font-medium tracking-tight">Новые заявки</h2>
        {summary.newest.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Новых заявок нет.</p>
        ) : (
          <div className="mt-3 flex flex-col gap-2">
            {summary.newest.map((b) => (
              <Link
                key={b.id}
                to="/dent/admin/bookings"
                className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-subtle tabular-nums">#{b.code}</p>
                    <p className="mt-1 font-medium leading-snug">{b.serviceName}</p>
                    <p className="mt-1 text-sm text-muted">
                      {b.clientName} · {b.phone}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {formatVisitDateLong(b.visitDate)} · {b.visitTime} · {b.doctorName}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={b.status} />
                    <UrgencyBadge urgency={b.urgency} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
