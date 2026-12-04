import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/demos/bloom/lib/cart";
import { formatPrice } from "@/demos/bloom/lib/format";
import { listProducts } from "@/demos/bloom/lib/server/catalog";
import { Button } from "@/demos/bloom/components/ui/button";
import { ProductImage } from "@/demos/bloom/components/product-image";
import { QtyStepper } from "@/demos/bloom/components/qty-stepper";

export const Route = createFileRoute("/bloom/cart")({ component: CartPage });

function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const products = useQuery({
    queryKey: ["products"],
    queryFn: () => listProducts({ data: {} }),
  });

  const byId = new Map((products.data ?? []).map((p) => [p.id, p]));
  const lines = items
    .map((line) => {
      const product = byId.get(line.productId);
      if (!product) return null;
      return { ...line, product };
    })
    .filter((x) => x !== null);

  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  if (!products.isLoading && items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-surface text-primary shadow-(--shadow-border)">
          <ShoppingBag className="size-7" />
        </span>
        <h1 className="font-display text-2xl font-medium">Корзина пуста</h1>
        <p className="max-w-xs text-sm text-muted">
          Добавьте букет или подарок — соберём заказ к нужному времени.
        </p>
        <Button asChild>
          <Link to="/bloom">Смотреть витрину</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pt-1">
      <h1 className="font-display text-2xl font-medium">Корзина</h1>
      <ul className="flex flex-col gap-3">
        {lines.map((line) => (
          <li
            key={line.productId}
            className="flex gap-3 rounded-2xl bg-surface p-2 shadow-(--shadow-border)"
          >
            <Link
              to="/bloom/product/$id"
              params={{ id: String(line.product.id) }}
              className="size-20 shrink-0 overflow-hidden rounded-xl"
            >
              <ProductImage src={line.product.imageUrl} alt={line.product.name} />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium leading-snug">{line.product.name}</p>
                <button
                  type="button"
                  className="flex size-9 items-center justify-center text-muted"
                  aria-label="Удалить"
                  onClick={() => remove(line.productId)}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <p className="text-sm tabular-nums text-muted">
                {formatPrice(line.product.price)}
              </p>
              <div className="mt-auto">
                <QtyStepper
                  value={line.qty}
                  min={1}
                  max={Math.max(1, line.product.stock)}
                  onChange={(q) => setQty(line.productId, q)}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="rounded-2xl bg-surface p-4 shadow-(--shadow-border)">
        <div className="flex items-center justify-between">
          <span className="text-muted">Итого</span>
          <span className="text-xl font-semibold tabular-nums">{formatPrice(total)}</span>
        </div>
      </div>

      <Button size="lg" className="w-full" asChild disabled={lines.length === 0}>
        <Link to="/bloom/checkout">Оформить заказ</Link>
      </Button>
    </div>
  );
}
