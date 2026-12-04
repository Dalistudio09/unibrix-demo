import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES } from "@/demos/bloom/lib/categories";
import { useCart } from "@/demos/bloom/lib/cart";
import { listProducts } from "@/demos/bloom/lib/server/catalog";
import { useSession } from "@/demos/bloom/lib/telegram";
import { ProductCard } from "@/demos/bloom/components/product-card";
import { ProductImage } from "@/demos/bloom/components/product-image";
import type { Product } from "@/demos/bloom/lib/types";

export const Route = createFileRoute("/bloom/")({
  loader: () => listProducts({ data: {} }),
  component: Home,
});

function Home() {
  const { haptic } = useSession();
  const add = useCart((s) => s.add);
  const initial = Route.useLoaderData();
  const products = useQuery({
    queryKey: ["products"],
    queryFn: () => listProducts({ data: {} }),
    initialData: initial,
  });

  const onAdd = (product: Product) => {
    add(product.id, 1);
    haptic("light");
    toast.success(`${product.name} в корзине`);
  };

  const popular = (products.data ?? []).filter((p) => p.isPopular).slice(0, 4);

  return (
    <div className="flex flex-col gap-8 pt-1">
      <section className="relative overflow-hidden rounded-3xl">
        <div className="aspect-video">
          <ProductImage
            src="/demos/bloom/hero.jpg"
            alt="Букеты Bloom flowers"
            className="rounded-3xl"
          />
        </div>
        <div className="absolute inset-0 rounded-3xl bg-linear-to-t from-banner/80 via-banner/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="font-display text-2xl font-medium leading-tight text-banner-fg">
            Цветы и подарки с доставкой
          </p>
          <p className="mt-1 text-sm text-banner-fg/80">
            Букеты, корзины и наборы к нужному часу
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xl font-medium">Категории</h2>
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to="/bloom/catalog/$category"
              params={{ category: cat.slug }}
              className="group overflow-hidden rounded-2xl bg-surface shadow-(--shadow-border)"
            >
              <div className="aspect-4/3 overflow-hidden">
                <ProductImage src={cat.image} alt={cat.title} />
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-fg">{cat.title}</p>
                  <p className="truncate text-xs text-muted">{cat.subtitle}</p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-subtle" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-xl font-medium">Популярное</h2>
        </div>
        {products.isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-3/4 animate-pulse rounded-2xl bg-border/60" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {popular.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={onAdd} />
            ))}
          </div>
        )}
      </section>

      
    </div>
  );
}
