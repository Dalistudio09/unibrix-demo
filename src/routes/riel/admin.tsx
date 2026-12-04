import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageBack, Shell } from "@/demos/riel/components/shell";
import { useTelegramSession } from "@/demos/riel/components/telegram-provider";
import { cn } from "@/lib/cn";
import { copy, statuses } from "@/demos/riel/lib/content";
import {
  budgetDisplay,
  formatLeadWhen,
  roomsLabel,
  stayLabel,
  typeLabel,
} from "@/demos/riel/lib/format";
import { listLeads } from "@/demos/riel/lib/leads.functions";
import { hapticSelect } from "@/demos/riel/lib/telegram";
import type { Lead, LeadStatus } from "@/demos/riel/lib/types";
import { LEAD_STATUSES } from "@/demos/riel/lib/types";

export const Route = createFileRoute("/riel/admin")({ component: AdminPage });

const filters: Array<{ id: "all" | LeadStatus; label: string }> = [
  { id: "all", label: copy.all },
  ...LEAD_STATUSES.map((id) => ({ id, label: statuses[id] })),
];

function statusTone(status: LeadStatus): string {
  if (status === "new") return "bg-sand text-graphite";
  if (status === "in_progress") return "bg-graphite-2 text-sand ring-1 ring-line";
  if (status === "viewing") return "bg-ok text-sand";
  if (status === "booked") return "bg-gold text-graphite";
  return "bg-danger text-sand";
}

function AdminPage() {
  const { ready, initData, session } = useTelegramSession();
  const [filter, setFilter] = useState<"all" | LeadStatus>("all");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!session.isAdmin) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void listLeads({
      data: {
        initData,
        status: filter === "all" ? undefined : filter,
      },
    })
      .then((rows) => {
        if (!cancelled) setLeads(rows);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, session.isAdmin, initData, filter]);

  if (!ready) {
    return (
      <Shell>
        <p className="pt-8 text-sm text-muted">…</p>
      </Shell>
    );
  }

  if (!session.isAdmin) {
    return (
      <Shell>
        <section className="pt-10">
          <h1 className="font-display text-4xl font-medium text-sand">
            {copy.lockedTitle}
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-sand-2">
            {copy.lockedBody}
          </p>
        </section>
      </Shell>
    );
  }

  return (
    <Shell wide>
      <PageBack to="/riel" />
      <header className="mb-5">
        <span className="gold-rule mb-3 block" />
        <h1 className="font-display text-4xl font-medium leading-none text-sand">
          {copy.desk}
        </h1>
        {session.preview ? (
          <p className="mt-2 text-sm text-muted">{copy.previewAdmin}</p>
        ) : null}
        <p className="mt-2 text-xs text-muted">{copy.botHint}</p>
      </header>
      <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {filters.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                hapticSelect();
                setFilter(item.id);
              }}
              className={cn(
                "min-h-11 shrink-0 px-4 text-sm font-medium transition-[background-color,color] duration-150",
                active
                  ? "bg-sand text-graphite"
                  : "bg-graphite-2 text-sand ring-1 ring-line",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {loading ? (
        <p className="text-sm text-muted">Загружаем заявки…</p>
      ) : error ? (
        <p className="text-sm text-danger">{copy.errorGeneric}</p>
      ) : leads.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted">{copy.emptyLeads}</p>
      ) : (
        <ul className="grid gap-3">
          {leads.map((lead) => (
            <li key={lead.id}>
              <Link
                to="/riel/admin/$id"
                params={{ id: String(lead.id) }}
                className="block bg-graphite-2 p-4 ring-1 ring-line transition-transform duration-150 active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted">
                      {stayLabel(lead.stay)} · #{lead.id}
                    </p>
                    <p className="mt-1 truncate font-medium text-sand">
                      {lead.name} · {lead.phone}
                    </p>
                    <p className="mt-1 text-sm text-sand-2">
                      {typeLabel(lead.propertyType)}
                      {lead.rooms ? ` · ${roomsLabel(lead.rooms)}` : ""} ·{" "}
                      {lead.district || "район не указан"} · {budgetDisplay(lead)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 px-2.5 py-1 text-xs font-medium",
                      statusTone(lead.status),
                    )}
                  >
                    {statuses[lead.status]}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted">
                  {formatLeadWhen(lead.createdAt)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}
