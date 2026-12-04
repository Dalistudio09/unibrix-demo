import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { createProduct, getProduct, updateProduct } from "@/demos/bloom/lib/server/catalog";
import { useSession } from "@/demos/bloom/lib/telegram";
import {
  draftFromProduct,
  emptyDraft,
  ProductForm,
  type ProductDraft,
} from "@/demos/bloom/components/product-form";

export const Route = createFileRoute("/bloom/admin/product/$id")({
  component: AdminProduct,
});

function AdminProduct() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const productId = Number(id);
  const { userId } = useSession();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [pending, setPending] = useState(false);

  const query = useQuery({
    queryKey: ["admin-product", productId],
    queryFn: () => getProduct({ data: { id: productId, includeHidden: true } }),
    enabled: !isNew && Number.isFinite(productId),
  });

  async function save(draft: ProductDraft) {
    setPending(true);
    const payload = {
      adminUserId: userId,
      name: draft.name.trim(),
      category: draft.category,
      price: Math.round(Number(draft.price)),
      description: draft.description.trim(),
      stock: Math.max(0, Math.round(Number(draft.stock) || 0)),
      imageUrl: draft.imageUrl.trim(),
      isActive: draft.isActive,
      isPopular: draft.isPopular,
    };
    try {
      if (isNew) {
        await createProduct({ data: payload });
        toast.success("Товар добавлен");
      } else {
        await updateProduct({ data: { ...payload, id: productId } });
        toast.success("Сохранено");
      }
      await qc.invalidateQueries({ queryKey: ["products"] });
      await qc.invalidateQueries({ queryKey: ["admin-products"] });
      await navigate({ to: "/bloom/admin/products" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setPending(false);
    }
  }

  if (!isNew && query.isLoading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-border/60" />;
  }
  if (!isNew && !query.data) {
    return <p className="text-sm text-muted">Товар не найден</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Link
          to="/bloom/admin/products"
          className="flex size-11 items-center justify-center rounded-xl bg-surface shadow-(--shadow-border)"
          aria-label="Назад"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <h2 className="font-display text-xl font-medium">
          {isNew ? "Новый товар" : "Редактировать"}
        </h2>
      </div>
      <ProductForm
        key={isNew ? "new" : String(query.data?.id)}
        initial={isNew ? emptyDraft() : draftFromProduct(query.data!)}
        pending={pending}
        submitLabel={isNew ? "Добавить" : "Сохранить"}
        onSubmit={save}
      />
    </div>
  );
}
