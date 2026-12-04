import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { categoryBySlug } from "@/demos/bloom/lib/categories";
import { formatPrice } from "@/demos/bloom/lib/format";
import { listProducts, toggleProductActive } from "@/demos/bloom/lib/server/catalog";
import { useSession } from "@/demos/bloom/lib/telegram";
import { Button } from "@/demos/bloom/components/ui/button";
import { ProductImage } from "@/demos/bloom/components/product-image";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bloom/admin/products")({
  component: AdminProducts,
});

function AdminProducts() {
  const { userId } = useSession();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => listProducts({ data: { includeHidden: true } }),
  });

  const toggle = useMutation({
    mutationFn: (vars: { id: number; isActive: boolean }) =>
      toggleProductActive({
        data: { adminUserId: userId, id: vars.id, isActive: vars.isActive },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const products = query.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <Button size="lg" asChild>
        <Link to="/bloom/admin/product/$id" params={{ id: "new" }}>
          <Plus className="size-4" />
          Добавить товар
        </Link>
      </Button>

      {query.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-border/60" />
      ) : (
        <ul className="flex flex-col gap-3">
          {products.map((p) => (
            <li
              key={p.id}
              className="flex gap-3 rounded-2xl bg-surface p-2 shadow-(--shadow-border)"
            >
              <Link
                to="/bloom/admin/product/$id"
                params={{ id: String(p.id) }}
                className="size-16 shrink-0 overflow-hidden rounded-xl"
              >
                <ProductImage src={p.imageUrl} alt={p.name} />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to="/bloom/admin/product/$id" params={{ id: String(p.id) }}>
                  <p className="truncate font-medium">{p.name}</p>
                </Link>
                <p className="text-xs text-muted">
                  {categoryBySlug(p.category)?.title} · {formatPrice(p.price)} · {p.stock} шт.
                </p>
                <button
                  type="button"
                  className={cn(
                    "mt-1 text-xs font-medium",
                    p.isActive ? "text-primary" : "text-muted",
                  )}
                  onClick={() => toggle.mutate({ id: p.id, isActive: !p.isActive })}
                >
                  {p.isActive ? "Скрыть" : "Показать"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
