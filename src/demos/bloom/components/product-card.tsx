import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { formatPrice } from "@/demos/bloom/lib/format";
import type { Product } from "@/demos/bloom/lib/types";
import { Button } from "@/demos/bloom/components/ui/button";
import { ProductImage } from "@/demos/bloom/components/product-image";

export function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (product: Product) => void;
}) {
  const out = product.stock <= 0;
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-surface shadow-(--shadow-border)">
      <Link
        to="/bloom/product/$id"
        params={{ id: String(product.id) }}
        className="relative block aspect-square overflow-hidden rounded-t-2xl"
      >
        <ProductImage src={product.imageUrl} alt={product.name} />
        {out ? (
          <span className="absolute inset-x-3 bottom-3 rounded-full bg-fg/70 px-3 py-1 text-center text-xs text-primary-fg">
            Нет в наличии
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link to="/bloom/product/$id" params={{ id: String(product.id) }}>
          <h3 className="font-display text-base font-medium leading-snug text-fg">
            {product.name}
          </h3>
        </Link>
        <div className="mt-auto flex items-center justify-between gap-2">
          <p className="text-sm font-semibold tabular-nums text-fg">
            {formatPrice(product.price)}
          </p>
          <Button
            size="icon"
            className="size-10 min-h-10 rounded-xl"
            disabled={out}
            aria-label="В корзину"
            onClick={() => onAdd(product)}
          >
            <Plus className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
