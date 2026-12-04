import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { formatDateTime, formatOrderNumber, formatPrice, statusLabel } from "@/demos/bloom/lib/format";
import { listAdminOrders } from "@/demos/bloom/lib/server/orders";
import { ORDER_STATUSES, type OrderStatus } from "@/demos/bloom/lib/types";
import { useSession } from "@/demos/bloom/lib/telegram";
import { StatusBadge } from "@/demos/bloom/components/ui/badge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bloom/admin/orders")({
  component: AdminOrders,
});

function AdminOrders() {
  const { userId } = useSession();
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const query = useQuery({
    queryKey: ["admin-orders", userId, status],
    queryFn: () =>
      listAdminOrders({
        data: {
          adminUserId: userId,
          status: status === "all" ? undefined : status,
        },
      }),
  });
  const orders = query.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <FilterChip active={status === "all"} onClick={() => setStatus("all")}>
          Все
        </FilterChip>
        {ORDER_STATUSES.map((s) => (
          <FilterChip
            key={s.id}
            active={status === s.id}
            onClick={() => setStatus(s.id)}
          >
            {s.label}
          </FilterChip>
        ))}
      </div>

      {query.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-border/60" />
      ) : orders.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">Нет заказов</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                to="/bloom/admin/order/$id"
                params={{ id: String(order.id) }}
                className="flex flex-col gap-1 rounded-2xl bg-surface p-4 shadow-(--shadow-border)"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium tabular-nums">
                    {formatOrderNumber(order.id)}
                  </span>
                  <StatusBadge status={order.status} label={statusLabel(order.status)} />
                </div>
                <p className="text-sm text-muted">
                  {order.customerName} · {order.phone}
                </p>
                <div className="flex justify-between text-sm">
                  <span className="text-subtle">{formatDateTime(order.createdAt)}</span>
                  <span className="font-semibold tabular-nums">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-9 shrink-0 rounded-full px-3 text-sm font-medium",
        active ? "bg-primary text-primary-fg" : "bg-surface text-muted shadow-(--shadow-border)",
      )}
    >
      {children}
    </button>
  );
}
