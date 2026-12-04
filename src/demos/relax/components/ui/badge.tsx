import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Admission } from "@/demos/relax/lib/catalog";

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

export function AdmissionBadge({ admission }: { admission: Admission }) {
  const map = {
    green: {
      label: "можно",
      className: "bg-ok-soft text-ok",
    },
    yellow: {
      label: "проверить",
      className: "bg-warn-soft text-warn",
    },
    red: {
      label: "на подтверждении",
      className: "bg-danger-soft text-danger",
    },
  } as const;
  const item = map[admission];
  return <Badge className={item.className}>{item.label}</Badge>;
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: "bg-surface-2 text-fg",
    confirmed: "bg-ok-soft text-ok",
    done: "bg-ok-soft text-ok",
    cancelled: "bg-danger-soft text-danger",
  };
  const labels: Record<string, string> = {
    new: "новая",
    confirmed: "подтверждена",
    done: "проведена",
    cancelled: "отменена",
  };
  return (
    <Badge className={map[status] ?? "bg-surface-2 text-muted"}>
      {labels[status] ?? status}
    </Badge>
  );
}
