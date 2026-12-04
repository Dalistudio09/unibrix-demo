import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import {
  durationLabel,
  formatKzt,
  priceFrom,
  type ServiceDef,
} from "@/demos/relax/lib/catalog";
import { haptic } from "@/demos/relax/lib/telegram";

export function ServiceTile({ service }: { service: ServiceDef }) {
  const duration = durationLabel(service);
  const from = service.variants.length > 1;
  return (
    <Link
      to="/relax/service/$id"
      params={{ id: service.id }}
      onClick={() => haptic("light")}
      className="btn-press flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)] transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-card-hover)]"
    >
      <div className="min-w-0 flex-1">
        <p className="font-display text-lg font-medium leading-snug tracking-tight text-fg">
          {service.name}
        </p>
        <p className="mt-1 text-sm text-muted">
          {duration ? `${duration} · ` : ""}
          {from ? "от " : ""}
          {formatKzt(priceFrom(service))}
        </p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-subtle" strokeWidth={1.75} />
    </Link>
  );
}
