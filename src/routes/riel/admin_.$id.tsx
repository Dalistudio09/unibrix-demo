import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageBack, Shell } from "@/demos/riel/components/shell";
import { useTelegramSession } from "@/demos/riel/components/telegram-provider";
import { cn } from "@/lib/cn";
import { copy, statuses } from "@/demos/riel/lib/content";
import {
  budgetDisplay,
  durationDisplay,
  formatCheckIn,
  formatLeadWhen,
  legalLabel,
  petsLabel,
  roomsLabel,
  stayLabel,
  typeLabel,
} from "@/demos/riel/lib/format";
import { getLead, updateLeadStatus } from "@/demos/riel/lib/leads.functions";
import { listingById } from "@/demos/riel/lib/listings";
import { hapticSelect } from "@/demos/riel/lib/telegram";
import type { Lead, LeadStatus } from "@/demos/riel/lib/types";
import { LEAD_STATUSES } from "@/demos/riel/lib/types";

export const Route = createFileRoute("/riel/admin_/$id")({ component: AdminLeadPage });

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm text-sand">{value}</dd>
    </div>
  );
}

function statusTone(status: LeadStatus, active: boolean): string {
  if (!active) return "bg-graphite-2 text-sand ring-1 ring-line";
  if (status === "new") return "bg-sand text-graphite";
  if (status === "in_progress") return "bg-sand-2 text-graphite";
  if (status === "viewing") return "bg-ok text-sand";
  if (status === "booked") return "bg-gold text-graphite";
  return "bg-danger text-sand";
}

function AdminLeadPage() {
  const { id } = Route.useParams();
  const leadId = Number(id);
  const { ready, initData, session } = useTelegramSession();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready || !session.isAdmin || !Number.isFinite(leadId)) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    void getLead({ data: { initData, id: leadId } })
      .then((row) => {
        if (!cancelled) setLead(row);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, session.isAdmin, initData, leadId]);

  async function setStatus(status: LeadStatus) {
    if (!lead) return;
    hapticSelect();
    try {
      const next = await updateLeadStatus({
        data: { initData, id: lead.id, status },
      });
      if (next) setLead(next);
    } catch {
      toast.error(copy.errorGeneric);
    }
  }

  if (!ready || loading) {
    return (
      <Shell>
        <p className="pt-8 text-sm text-muted">…</p>
      </Shell>
    );
  }

  if (!session.isAdmin) {
    return (
      <Shell>
        <h1 className="pt-10 font-display text-4xl font-medium text-sand">
          {copy.lockedTitle}
        </h1>
        <p className="mt-4 text-sm text-sand-2">{copy.lockedBody}</p>
      </Shell>
    );
  }

  if (!lead) {
    return (
      <Shell>
        <PageBack to="/riel/admin" />
        <p className="text-sm text-muted">Заявка не найдена.</p>
      </Shell>
    );
  }

  const listing = lead.listingId ? listingById(lead.listingId) : undefined;

  return (
    <Shell>
      <PageBack to="/riel/admin" />
      <header className="mb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">
          {stayLabel(lead.stay)} · #{lead.id}
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium text-sand">
          {lead.name}
        </h1>
        <a
          href={`tel:${lead.phone}`}
          className="mt-1 inline-flex min-h-11 items-center text-base text-sand"
        >
          {lead.phone}
        </a>
        <p className="text-xs text-muted">{formatLeadWhen(lead.createdAt)}</p>
      </header>

      <div className="mb-6">
        <p className="mb-2 text-sm font-medium text-sand-2">{copy.status}</p>
        <div className="flex flex-wrap gap-2">
          {LEAD_STATUSES.map((status) => {
            const active = lead.status === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatus(status)}
                className={cn(
                  "min-h-11 min-w-[7.5rem] flex-1 px-3 text-sm font-medium transition-[background-color,color] duration-150",
                  statusTone(status, active),
                )}
              >
                {statuses[status]}
              </button>
            );
          })}
        </div>
      </div>

      <dl className="divide-y divide-line bg-graphite-2 px-4 ring-1 ring-line">
        <Row label="Формат" value={stayLabel(lead.stay)} />
        <Row label="Тип" value={typeLabel(lead.propertyType)} />
        <Row label="Комнаты" value={roomsLabel(lead.rooms)} />
        <Row label="Район" value={lead.district} />
        <Row label="Бюджет" value={budgetDisplay(lead)} />
        <Row label="Заезд" value={formatCheckIn(lead.checkIn)} />
        <Row label="Срок" value={durationDisplay(lead.duration)} />
        <Row label="Человек" value={lead.guests} />
        <Row label="Животные" value={petsLabel(lead.pets)} />
        {lead.propertyType === "office" ? (
          <>
            <Row label="Офис на" value={lead.officePeople} />
            <Row label="Юр. адрес" value={legalLabel(lead.legalAddress)} />
          </>
        ) : null}
        <Row
          label="Объект"
          value={listing ? `${listing.title} · ${listing.district}` : lead.listingId}
        />
        <Row label="Комментарий" value={lead.comment} />
        <Row
          label="Telegram"
          value={
            lead.telegramUsername
              ? `@${lead.telegramUsername}`
              : lead.telegramUserId
          }
        />
      </dl>

      <p className="mt-6 text-center text-xs text-muted">{copy.legal}</p>
      <Link
        to="/riel/admin"
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center text-sm text-muted"
      >
        {copy.desk}
      </Link>
    </Shell>
  );
}
