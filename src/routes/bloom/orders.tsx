import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import { formatDateTime, formatOrderNumber, formatPrice, statusLabel } from "@/demos/bloom/lib/format";
import { listMyOrders } from "@/demos/bloom/lib/server/orders";
import { useSession } from "@/demos/bloom/lib/telegram";
import { StatusBadge } from "@/demos/bloom/components/ui/badge";
import { Button } from "@/demos/bloom/components/ui/button";

export const Route = createFileRoute("/bloom/orders")({ component: OrdersPage });

function OrdersPage() {
  const { userId } = useSession();
  const query = useQuery({
    queryKey: ["orders", userId],
    queryFn: () => listMyOrders({ data: { userId } }),
  });

  const orders = query.data ?? [];

  return (
    <div className="flex flex-col gap-5 pt-1">
      <h1 className="font-display text-2xl font-medium">Мои заказы</h1>
      {query.isLoading ? (
        <div className="flex flex-col gap-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-border/60" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-surface text-primary shadow-(--shadow-border)">
            <ClipboardList className="size-7" />
          </span>
          <p className="text-sm text-muted">Пока нет заказов</p>
          <Button asChild>
            <Link to="/bloom">Выбрать букет</Link>
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-(--shadow-border)"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium tabular-nums">{formatOrderNumber(order.id)}</p>
                <StatusBadge status={order.status} label={statusLabel(order.status)} />
              </div>
              <p className="text-sm text-muted">
                {order.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}
              </p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-subtle">{formatDateTime(order.createdAt)}</span>
                <span className="font-semibold tabular-nums">{formatPrice(order.total)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
