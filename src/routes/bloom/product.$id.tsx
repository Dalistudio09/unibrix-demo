import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { categoryBySlug } from "@/demos/bloom/lib/categories";
import { useCart } from "@/demos/bloom/lib/cart";
import { formatPrice } from "@/demos/bloom/lib/format";
import { getProduct } from "@/demos/bloom/lib/server/catalog";
import { useSession } from "@/demos/bloom/lib/telegram";
import { Button } from "@/demos/bloom/components/ui/button";
import { ProductImage } from "@/demos/bloom/components/product-image";
import { QtyStepper } from "@/demos/bloom/components/qty-stepper";

export const Route = createFileRoute("/bloom/product/$id")({
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const productId = Number(id);
  const { haptic } = useSession();
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const query = useQuery({
    queryKey: ["product", productId],
    queryFn: () => getProduct({ data: { id: productId } }),
    enabled: Number.isFinite(productId),
  });

  const product = query.data;
  if (query.isLoading) {
    return <div className="mt-4 aspect-square animate-pulse rounded-3xl bg-border/60" />;
  }
  if (!product) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">Товар не найден</p>
        <Button asChild className="mt-4">
          <Link to="/bloom">На главную</Link>
        </Button>
      </div>
    );
  }

  const cat = categoryBySlug(product.category);
  const out = product.stock <= 0;
  const max = Math.max(1, product.stock);

  const addToCart = () => {
    add(product.id, qty);
    haptic("medium");
    toast.success(`${product.name} в корзине`);
  };

  return (
    <div className="flex flex-col gap-5 pb-4 pt-1">
      <div className="relative overflow-hidden rounded-3xl">
        <div className="aspect-square">
          <ProductImage src={product.imageUrl} alt={product.name} className="rounded-3xl" />
        </div>
        <Link
          to="/bloom/catalog/$category"
          params={{ category: product.category }}
          className="absolute left-3 top-3 flex size-11 items-center justify-center rounded-xl bg-surface/90 text-fg shadow-(--shadow-border) backdrop-blur-sm"
          aria-label="Назад"
        >
          <ArrowLeft className="size-4" />
        </Link>
      </div>

      <div className="flex flex-col gap-2">
        {cat ? <p className="text-xs font-medium uppercase tracking-wider text-muted">{cat.title}</p> : null}
        <h1 className="font-display text-3xl font-medium leading-tight">{product.name}</h1>
        <p className="text-2xl font-semibold tabular-nums text-fg">{formatPrice(product.price)}</p>
        <p className="text-sm leading-relaxed text-muted">{product.description}</p>
        <p className="text-xs text-subtle">
          {out ? "Нет в наличии" : `В наличии: ${product.stock} шт.`}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <QtyStepper value={qty} min={1} max={max} onChange={setQty} />
        <Button size="lg" className="flex-1" disabled={out} onClick={addToCart}>
          Добавить в корзину
        </Button>
      </div>
    </div>
  );
}
