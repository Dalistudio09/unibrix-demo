import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/demos/bloom/lib/types";

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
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

const STATUS_CLASS: Record<OrderStatus, string> = {
  new: "bg-rose/15 text-rose",
  in_progress: "bg-primary/15 text-primary",
  delivering: "bg-banner/10 text-banner",
  delivered: "bg-border text-muted",
  cancelled: "bg-warn/10 text-warn",
};

export function StatusBadge({ status, label }: { status: OrderStatus; label: string }) {
  return <Badge className={STATUS_CLASS[status]}>{label}</Badge>;
}
