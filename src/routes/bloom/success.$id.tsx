import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { formatOrderNumber } from "@/demos/bloom/lib/format";
import { getOrder } from "@/demos/bloom/lib/server/orders";
import { useSession } from "@/demos/bloom/lib/telegram";
import { Button } from "@/demos/bloom/components/ui/button";

export const Route = createFileRoute("/bloom/success/$id")({
  component: SuccessPage,
});

function SuccessPage() {
  const { id } = Route.useParams();
  const { userId } = useSession();
  const orderId = Number(id);
  const query = useQuery({
    queryKey: ["order", orderId, userId],
    queryFn: () => getOrder({ data: { id: orderId, userId } }),
    enabled: Number.isFinite(orderId),
  });

  const number = formatOrderNumber(orderId);

  return (
    <div className="flex flex-col items-center gap-5 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-fg">
        <Check className="size-8" />
      </span>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-medium">Заказ принят</h1>
        <p className="max-w-xs text-sm leading-relaxed text-muted">
          Мы напишем вам в Telegram.
        </p>
      </div>
      <p className="rounded-2xl bg-surface px-5 py-3 font-medium tabular-nums shadow-(--shadow-border)">
        Номер заказа {query.data ? formatOrderNumber(query.data.id) : number}
      </p>
      <div className="flex w-full flex-col gap-2">
        <Button size="lg" asChild>
          <Link to="/bloom/orders">Мои заказы</Link>
        </Button>
        <Button size="lg" variant="secondary" asChild>
          <Link to="/bloom">На главную</Link>
        </Button>
      </div>
    </div>
  );
}
