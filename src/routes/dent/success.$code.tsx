import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/demos/dent/components/app-shell";
import { buttonVariants } from "@/demos/dent/components/ui/button";
import { StatusBadge, UrgencyBadge } from "@/demos/dent/components/ui/badge";
import { getBookingByCode, type BookingRow } from "@/demos/dent/lib/clinic";
import { useTelegram } from "@/demos/dent/components/telegram-provider";
import { durationLabel, priceLabel, getService } from "@/demos/dent/lib/catalog";
import { formatVisitDateLong } from "@/demos/dent/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dent/success/$code")({
  component: SuccessPage,
});

function SuccessPage() {
  const { code } = Route.useParams();
  const { identity, ready } = useTelegram();
  const [booking, setBooking] = useState<BookingRow | null>(null);

  useEffect(() => {
    if (!ready) return;
    getBookingByCode({ data: { identity, code } }).then(setBooking);
  }, [ready, identity, code]);

  const service = booking ? getService(booking.serviceId) : undefined;

  return (
    <AppShell title="Готово" backTo="/dent">
      <p className="text-sm font-medium tracking-widest text-primary">DENT</p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-tight">Заявка принята</h1>
      <p className="mt-3 text-base leading-relaxed text-muted">
        Клиника получила заявку целиком. Это запись, не диагноз.
      </p>

      <div className="mt-6 rounded-2xl bg-surface p-5 shadow-[var(--shadow-card)]">
        <p className="text-sm text-muted">Номер записи</p>
        <p className="mt-1 font-display text-3xl tabular-nums tracking-tight">#{code}</p>
        {booking ? (
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted">Статус</span>
              <StatusBadge status={booking.status} />
            </div>
            <p className="leading-relaxed text-fg">
              {booking.serviceName}
              {` · ${durationLabel(booking.durationMin)} · ${
                service ? priceLabel(service) : "стоимость после осмотра"
              }`}
            </p>
            <p className="text-muted">
              {booking.doctorName} · {formatVisitDateLong(booking.visitDate)} · {booking.visitTime}
            </p>
            <UrgencyBadge urgency={booking.urgency} />
          </div>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <Link to="/dent/bookings" className={cn(buttonVariants())}>
          Мои записи
        </Link>
        <Link to="/dent" className={cn(buttonVariants({ variant: "secondary" }))}>
          На главную
        </Link>
      </div>
    </AppShell>
  );
}
