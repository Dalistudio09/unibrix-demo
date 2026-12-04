import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/demos/relax/components/app-shell";
import { buttonVariants } from "@/demos/relax/components/ui/button";
import { AdmissionBadge } from "@/demos/relax/components/ui/badge";
import { getBookingByCode, type BookingRow } from "@/demos/relax/lib/studio";
import { useTelegram } from "@/demos/relax/components/telegram-provider";
import { formatDuration, formatKzt } from "@/demos/relax/lib/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/relax/success/$code")({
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

  return (
    <AppShell title="Готово" backTo="/relax">
      <p className="text-sm font-medium tracking-widest text-muted">RELAX</p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-tight">
        Заявка принята
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted">
        Мы напишем вам в Telegram.
      </p>

      <div className="mt-6 rounded-2xl bg-surface p-5 shadow-[var(--shadow-card)]">
        <p className="text-sm text-muted">Номер записи</p>
        <p className="mt-1 font-display text-3xl tabular-nums tracking-tight">#{code}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-sm text-muted">Статус допуска</span>
          {booking ? <AdmissionBadge admission={booking.admission} /> : null}
        </div>
        {booking ? (
          <p className="mt-4 text-sm leading-relaxed text-fg">
            {booking.serviceName}
            {formatDuration(booking.durationMin)
              ? ` · ${formatDuration(booking.durationMin)}`
              : ""}
            {` · ${formatKzt(booking.price)}`}
          </p>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <Link to="/relax/bookings" className={cn(buttonVariants())}>
          Мои записи
        </Link>
        <Link to="/relax" className={cn(buttonVariants({ variant: "secondary" }))}>
          На главную
        </Link>
      </div>
    </AppShell>
  );
}
