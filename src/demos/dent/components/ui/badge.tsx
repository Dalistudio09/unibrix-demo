import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, URGENCY_LABEL } from "@/demos/dent/lib/catalog";

export function Badge({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: "bg-surface-2 text-fg",
    confirmed: "bg-ok-soft text-ok",
    visit: "bg-ok-soft text-ok",
    cancelled: "bg-danger-soft text-danger",
  };
  return (
    <Badge className={map[status] ?? "bg-surface-2 text-muted"}>
      {STATUS_LABEL[status] ?? status}
    </Badge>
  );
}

export function UrgencyBadge({ urgency }: { urgency: string }) {
  if (urgency !== "pain") return null;
  return <Badge className="bg-pain-soft text-pain">{URGENCY_LABEL.pain}</Badge>;
}
