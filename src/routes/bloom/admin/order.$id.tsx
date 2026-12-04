import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import {
  formatDateTime,
  formatOrderNumber,
  formatPrice,
  statusLabel,
} from "@/demos/bloom/lib/format";
import { getOrder, updateOrderStatus } from "@/demos/bloom/lib/server/orders";
import { ORDER_STATUSES, type OrderStatus } from "@/demos/bloom/lib/types";
import { useSession } from "@/demos/bloom/lib/telegram";
import { StatusBadge } from "@/demos/bloom/components/ui/badge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bloom/admin/order/$id")({
  component: AdminOrder,
});

function AdminOrder() {
  const { id } = Route.useParams();
  const orderId = Number(id);
  const { userId } = useSession();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-order", orderId, userId],
    queryFn: () => getOrder({ data: { id: orderId, userId } }),
    enabled: Number.isFinite(orderId),
  });

  const mutation = useMutation({
    mutationFn: (status: OrderStatus) =>
      updateOrderStatus({ data: { adminUserId: userId, id: orderId, status } }),
    onSuccess: () => {
      toast.success("Статус обновлён");
      qc.invalidateQueries({ queryKey: ["admin-order", orderId] });
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const order = query.data;
  if (query.isLoading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-border/60" />;
  }
  if (!order) {
    return <p className="py-8 text-center text-sm text-muted">Заказ не найден</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Link
          to="/bloom/admin/orders"
          className="flex size-11 items-center justify-center rounded-xl bg-surface shadow-(--shadow-border)"
          aria-label="Назад"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <p className="font-display text-xl font-medium tabular-nums">
            {formatOrderNumber(order.id)}
          </p>
          <p className="text-xs text-muted">{formatDateTime(order.createdAt)}</p>
        </div>
      </div>

      <StatusBadge status={order.status} label={statusLabel(order.status)} />

      <section className="flex flex-col gap-1 rounded-2xl bg-surface p-4 text-sm shadow-(--shadow-border)">
        <Row label="Имя" value={order.customerName} />
        <Row label="Телефон" value={order.phone} />
        <Row
          label="Способ"
          value={order.deliveryType === "pickup" ? "Самовывоз" : "Доставка"}
        />
        <Row label="Когда" value={order.deliveryDate} />
        <Row label="Адрес" value={order.address} />
        {order.postcardText ? <Row label="Открытка" value={order.postcardText} /> : null}
        {order.comment ? <Row label="Комментарий" value={order.comment} /> : null}
      </section>

      <section className="rounded-2xl bg-surface p-4 shadow-(--shadow-border)">
        <p className="mb-2 text-sm font-medium">Состав</p>
        <ul className="flex flex-col gap-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-2">
              <span>
                {item.name} × {item.qty}
              </span>
              <span className="tabular-nums">
                {formatPrice(item.price * item.qty)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-border pt-3 font-semibold">
          <span>Итого</span>
          <span className="tabular-nums">{formatPrice(order.total)}</span>
        </div>
      </section>

      <div>
        <p className="mb-2 text-sm font-medium">Сменить статус</p>
        <div className="flex flex-col gap-2">
          {ORDER_STATUSES.map((s) => (
            <button
              key={s.id}
              type="button"
              disabled={mutation.isPending || order.status === s.id}
              onClick={() => mutation.mutate(s.id)}
              className={cn(
                "h-11 rounded-xl px-4 text-left text-sm font-medium",
                order.status === s.id
                  ? "bg-primary text-primary-fg"
                  : "bg-surface text-fg shadow-(--shadow-border)",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-1">
      <span className="text-muted">{label}</span>
      <span className="max-w-[60%] text-right">{value}</span>
    </div>
  );
}
