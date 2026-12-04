import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/demos/relax/components/app-shell";
import { useTelegram } from "@/demos/relax/components/telegram-provider";
import { durationLabel, formatKzt, priceFrom } from "@/demos/relax/lib/catalog";
import {
  listAdminServices,
  setServiceActive,
  type PublicService,
} from "@/demos/relax/lib/studio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/relax/admin/services")({
  component: AdminServices,
});

function AdminServices() {
  const { identity, isAdmin, ready } = useTelegram();
  const [rows, setRows] = useState<PublicService[] | null>(null);
  const [error, setError] = useState("");

  async function reload() {
    const list = await listAdminServices({ data: { identity } });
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
      <AppShell title="Услуги" backTo="/relax">
        <p className="text-muted">Нет доступа.</p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Услуги" backTo="/relax/admin">
      <p className="mb-4 text-sm leading-relaxed text-muted">
        Скрытая услуга не показывается клиентам. Сама запись при этом не удаляется.
      </p>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {rows == null ? (
        <p className="text-sm text-muted">Загружаем…</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((s) => (
            <article
              key={s.id}
              className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]"
            >
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-medium leading-snug">{s.name}</p>
                <p className="mt-1 text-sm text-muted">
                  {durationLabel(s) ? `${durationLabel(s)} · ` : ""}
                  {s.variants.length > 1 ? "от " : ""}
                  {formatKzt(priceFrom(s))}
                </p>
                {!s.active ? (
                  <p className="mt-1 text-xs text-warn">Скрыта</p>
                ) : null}
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={s.active}
                aria-label={s.active ? "Скрыть услугу" : "Показать услугу"}
                onClick={async () => {
                  await setServiceActive({
                    data: { identity, id: s.id, active: !s.active },
                  });
                  await reload();
                }}
                className={cn(
                  "relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150",
                  s.active ? "bg-primary" : "bg-line",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 size-6 rounded-full bg-surface shadow-sm transition-transform duration-150",
                    s.active ? "translate-x-5" : "translate-x-0.5",
                  )}
                />
              </button>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}
