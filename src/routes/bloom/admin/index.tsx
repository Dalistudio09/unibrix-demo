import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { formatDateTime, formatOrderNumber, formatPrice, statusLabel } from "@/demos/bloom/lib/format";
import { getAdminDashboard } from "@/demos/bloom/lib/server/orders";
import { useSession } from "@/demos/bloom/lib/telegram";
import { StatusBadge } from "@/demos/bloom/components/ui/badge";

export const Route = createFileRoute("/bloom/admin/")({
  component: AdminHome,
});

function AdminHome() {
  const { userId } = useSession();
  const query = useQuery({
    queryKey: ["admin-dashboard", userId],
    queryFn: () => getAdminDashboard({ data: { adminUserId: userId } }),
  });

  const newCount = query.data?.newCount ?? 0;
  const latest = query.data?.latest ?? [];

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-3xl bg-primary px-5 py-6 text-primary-fg">
        <p className="text-sm text-primary-fg/80">Новые заказы</p>
        <p className="mt-1 font-display text-4xl font-medium tabular-nums">{newCount}</p>
      </div>

      <div className="flex items-end justify-between">
        <h2 className="font-display text-xl font-medium">Последние 5 заказов</h2>
        <Link to="/bloom/admin/orders" className="text-sm font-medium text-primary">
          Все
        </Link>
      </div>

      {query.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-border/60" />
      ) : latest.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">Заказов ещё нет</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {latest.map((order) => (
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
                <p className="text-sm text-muted">{order.customerName}</p>
                <div className="flex justify-between text-sm">
                  <span className="text-subtle">{formatDateTime(order.createdAt)}</span>
                  <span className="tabular-nums">{formatPrice(order.total)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
