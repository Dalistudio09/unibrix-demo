import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { categoryBySlug } from "@/demos/bloom/lib/categories";
import { useCart } from "@/demos/bloom/lib/cart";
import { listProducts } from "@/demos/bloom/lib/server/catalog";
import { useSession } from "@/demos/bloom/lib/telegram";
import { ProductCard } from "@/demos/bloom/components/product-card";
import type { Product } from "@/demos/bloom/lib/types";

export const Route = createFileRoute("/bloom/catalog/$category")({
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const meta = categoryBySlug(category);
  const { haptic } = useSession();
  const add = useCart((s) => s.add);
  const products = useQuery({
    queryKey: ["products"],
    queryFn: () => listProducts({ data: {} }),
  });

  const onAdd = (product: Product) => {
    add(product.id, 1);
    haptic("light");
    toast.success(`${product.name} в корзине`);
  };

  const items = (products.data ?? []).filter((p) => p.category === category);

  return (
    <div className="flex flex-col gap-5 pt-1">
      <div className="flex items-center gap-3">
        <Link
          to="/bloom"
          className="flex size-11 items-center justify-center rounded-xl bg-surface shadow-(--shadow-border)"
          aria-label="Назад"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-medium">
            {meta?.title ?? "Каталог"}
          </h1>
          {meta ? <p className="text-sm text-muted">{meta.subtitle}</p> : null}
        </div>
      </div>

      {products.isLoading ? (
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="aspect-3/4 animate-pulse rounded-2xl bg-border/60" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted">Пока ничего нет</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={onAdd} />
          ))}
        </div>
      )}
    </div>
  );
}
