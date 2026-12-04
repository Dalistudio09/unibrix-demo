import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import { AppShell } from "@/demos/dent/components/app-shell";
import { SERVICES, durationLabel, priceLabel } from "@/demos/dent/lib/catalog";
import { haptic } from "@/demos/dent/lib/telegram";

export const Route = createFileRoute("/dent/")({
  component: Home,
});

function Home() {
  return (
    <AppShell>
      <section className="enter-1">
        <h1 className="font-display text-5xl font-medium leading-none tracking-tight text-fg">
          Dent
        </h1>
        <p className="mt-3 max-w-[22rem] text-base leading-relaxed text-muted">
          Запись на приём. Лечение назначает врач на осмотре.
        </p>
      </section>

      <section className="enter-2 mt-8">
        <div className="grid grid-cols-2 gap-3">
          {SERVICES.map((service) => (
            <Link
              key={service.id}
              to="/dent/book/$id"
              params={{ id: service.id }}
              onClick={() => haptic("light")}
              className="btn-press overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-card)] transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-card-hover)]"
            >
              <img
                src={service.photo}
                alt=""
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="px-3 py-3">
                <p className="font-display text-[15px] font-medium leading-snug tracking-tight text-fg">
                  {service.name}
                </p>
                <p className="mt-1 text-xs leading-snug text-muted">
                  {durationLabel(service.durationMin)} · {priceLabel(service)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="enter-3 mt-6">
        <Link
          to="/dent/bookings"
          onClick={() => haptic("light")}
          className="btn-press flex h-12 items-center justify-center gap-2 rounded-xl bg-surface text-sm font-medium text-fg shadow-[var(--shadow-card)]"
        >
          <CalendarDays className="size-4" strokeWidth={1.75} />
          Мои записи
        </Link>
      </div>
    </AppShell>
  );
}
