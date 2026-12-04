import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/demos/relax/components/app-shell";
import { buttonVariants } from "@/demos/relax/components/ui/button";
import { AdmissionBadge, StatusBadge } from "@/demos/relax/components/ui/badge";
import { useTelegram } from "@/demos/relax/components/telegram-provider";
import { getAdminSummary, type BookingRow } from "@/demos/relax/lib/studio";
import { formatDuration } from "@/demos/relax/lib/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/relax/admin/")({
  component: AdminHome,
});

function AdminHome() {
  const { identity, isAdmin, ready } = useTelegram();
  const [data, setData] = useState<Awaited<ReturnType<typeof getAdminSummary>> | null>(
    null,
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready || !isAdmin) return;
    getAdminSummary({ data: { identity } })
      .then(setData)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Нет доступа.");
      });
  }, [ready, isAdmin, identity]);

  if (ready && !isAdmin) {
    return (
      <AppShell title="Админка" backTo="/relax">
        <p className="text-muted">Нет доступа.</p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Админка" backTo="/relax">
      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
          <p className="text-sm text-muted">Новые</p>
          <p className="mt-1 font-display text-3xl tabular-nums">{data?.newCount ?? "—"}</p>
        </div>
        <div className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
          <p className="text-sm text-muted">Проверить</p>
          <p className="mt-1 font-display text-3xl tabular-nums">
            {data?.reviewCount ?? "—"}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Link to="/relax/admin/bookings" className={cn(buttonVariants())}>
          Все записи
        </Link>
        <Link
          to="/relax/admin/services"
          className={cn(buttonVariants({ variant: "secondary" }))}
        >
          Услуги
        </Link>
      </div>

      <Section title="Нужно проверить" items={data?.review ?? []} empty="Пока ничего проверять." />
      <Section title="Новые заявки" items={data?.newest ?? []} empty="Новых заявок нет." />
      <Section title="Последние записи" items={data?.latest ?? []} empty="Заявок пока нет." />
    </AppShell>
  );
}

function Section({
  title,
  items,
  empty,
}: {
  title: string;
  items: BookingRow[];
  empty: string;
}) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-xl font-medium tracking-tight">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted">{empty}</p>
      ) : (
        <div className="mt-3 flex flex-col gap-2">
          {items.map((b) => (
            <Link
              key={b.id}
              to="/relax/admin/bookings"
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
                    {b.visitDate && b.visitTime
                      ? `${b.visitDate} ${b.visitTime}`
                      : "без слота"}
                    {formatDuration(b.durationMin) ? ` · ${formatDuration(b.durationMin)}` : ""}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={b.status} />
                  <AdmissionBadge admission={b.admission} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
