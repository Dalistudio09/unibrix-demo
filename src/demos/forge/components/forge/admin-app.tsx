import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { BookingStatus } from "@/demos/forge/lib/catalog";
import { content } from "@/demos/forge/lib/content";
import { formatDateTime, formatPrice } from "@/demos/forge/lib/format";
import {
  getBootstrap,
  listAdminBookings,
  updateBookingStatus,
  type BookingDto,
} from "@/demos/forge/lib/forge.functions";
import { identityPayload, initTelegramUi } from "@/demos/forge/lib/telegram";
import { cn } from "@/lib/utils";
import { AppShell } from "@/demos/forge/components/forge/app-shell";
import { ScreenHeader } from "@/demos/forge/components/forge/screen-header";
import { StatusPill } from "@/demos/forge/components/forge/status-pill";

type Filter = "all" | BookingStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "new", label: content.admin.filters.new },
  { id: "all", label: content.admin.filters.all },
  { id: "confirmed", label: content.admin.filters.confirmed },
  { id: "done", label: content.admin.filters.done },
  { id: "cancelled", label: content.admin.filters.cancelled },
];

export function AdminApp() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [filter, setFilter] = useState<Filter>("new");
  const [bookings, setBookings] = useState<BookingDto[] | null>(null);
  const [error, setError] = useState("");

  async function loadBookings(status: Filter) {
    const rows = await listAdminBookings({
      data: {
        ...identityPayload(),
        status: status === "all" ? undefined : status,
      },
    });
    setBookings(rows);
  }

  useEffect(() => {
    initTelegramUi();
    void (async () => {
      try {
        const session = await getBootstrap({ data: identityPayload() });
        setAllowed(session.isAdmin);
        if (session.isAdmin) await loadBookings("new");
      } catch (err) {
        setAllowed(false);
        setError(err instanceof Error ? err.message : content.errors.forbidden);
      }
    })();
  }, []);

  async function changeFilter(next: Filter) {
    setFilter(next);
    setError("");
    setBookings(null);
    try {
      await loadBookings(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : content.errors.loadFailed);
      setBookings([]);
    }
  }

  async function changeStatus(id: number, status: BookingStatus) {
    setError("");
    try {
      await updateBookingStatus({
        data: { ...identityPayload(), id, status },
      });
      await loadBookings(filter);
    } catch (err) {
      setError(err instanceof Error ? err.message : content.errors.statusFailed);
    }
  }

  if (allowed === null) {
    return (
      <AppShell>
        <p className="text-sm text-muted">{content.admin.loading}</p>
      </AppShell>
    );
  }

  if (!allowed) {
    return (
      <AppShell>
        <ScreenHeader title={content.admin.title} />
        <p className="text-sm leading-relaxed text-muted">
          {content.admin.denied}
        </p>
        <Link
          to="/forge"
          className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-accent px-5 text-sm font-medium text-accent-fg"
        >
          {content.admin.backHome}
        </Link>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <ScreenHeader
        title={content.admin.title}
        action={
          <Link to="/forge" className="text-sm font-medium text-muted">
            {content.admin.toShop}
          </Link>
        }
      />

      <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => void changeFilter(item.id)}
            className={cn(
              "h-11 shrink-0 rounded-full px-4 text-sm font-medium",
              filter === item.id
                ? "bg-accent text-accent-fg"
                : "bg-surface text-muted shadow-card",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error ? <p className="mb-4 text-sm text-danger">{error}</p> : null}

      {bookings === null ? (
        <p className="text-sm text-muted">{content.admin.loading}</p>
      ) : bookings.length === 0 ? (
        <p className="text-sm text-muted">{content.admin.empty}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {bookings.map((booking) => (
            <article
              key={booking.id}
              className="rounded-xl bg-surface p-4 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    #{booking.id} · {booking.clientName}
                  </p>
                  <p className="mt-1 text-sm text-muted">{booking.phone}</p>
                </div>
                <StatusPill status={booking.status} />
              </div>
              <dl className="mt-4 grid gap-1 text-sm">
                <Row
                  label={content.admin.fields.service}
                  value={booking.serviceName}
                />
                <Row
                  label={content.admin.fields.barber}
                  value={booking.barberName}
                />
                <Row
                  label={content.admin.fields.when}
                  value={formatDateTime(booking.date, booking.time)}
                />
                <Row
                  label={content.admin.fields.price}
                  value={formatPrice(booking.price)}
                />
                <Row
                  label={content.admin.fields.comment}
                  value={booking.comment.trim() || content.admin.dash}
                />
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                {booking.status === "new" ? (
                  <Action
                    onClick={() => void changeStatus(booking.id, "confirmed")}
                  >
                    {content.admin.actions.confirm}
                  </Action>
                ) : null}
                {booking.status === "confirmed" ? (
                  <Action onClick={() => void changeStatus(booking.id, "done")}>
                    {content.admin.actions.done}
                  </Action>
                ) : null}
                {booking.status !== "cancelled" && booking.status !== "done" ? (
                  <Action
                    tone="danger"
                    onClick={() => void changeStatus(booking.id, "cancelled")}
                  >
                    {content.admin.actions.cancel}
                  </Action>
                ) : null}
                {booking.status === "cancelled" || booking.status === "done" ? (
                  <Action onClick={() => void changeStatus(booking.id, "new")}>
                    {content.admin.actions.reopen}
                  </Action>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right">{value}</dd>
    </div>
  );
}

function Action({
  children,
  onClick,
  tone = "default",
}: {
  children: string;
  onClick: () => void;
  tone?: "default" | "danger";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium",
        tone === "danger" ? "bg-surface-2 text-danger" : "bg-surface-2 text-fg",
      )}
    >
      {children}
    </button>
  );
}
