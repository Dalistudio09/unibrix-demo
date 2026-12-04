import { useState } from "react";
import { CATEGORIES } from "@/demos/bloom/lib/categories";
import type { CategorySlug, Product } from "@/demos/bloom/lib/types";
import { Button } from "@/demos/bloom/components/ui/button";
import { Input } from "@/demos/bloom/components/ui/input";
import { Label } from "@/demos/bloom/components/ui/label";
import { Textarea } from "@/demos/bloom/components/ui/textarea";
import { ProductImage } from "@/demos/bloom/components/product-image";

export type ProductDraft = {
  name: string;
  category: CategorySlug;
  price: string;
  description: string;
  stock: string;
  imageUrl: string;
  isActive: boolean;
  isPopular: boolean;
};

export function emptyDraft(): ProductDraft {
  return {
    name: "",
    category: "bouquets",
    price: "",
    description: "",
    stock: "0",
    imageUrl: "/demos/bloom/products/tenderness.jpg",
    isActive: true,
    isPopular: false,
  };
}

export function draftFromProduct(p: Product): ProductDraft {
  return {
    name: p.name,
    category: p.category,
    price: String(p.price),
    description: p.description,
    stock: String(p.stock),
    imageUrl: p.imageUrl,
    isActive: p.isActive,
    isPopular: p.isPopular,
  };
}

export function ProductForm({
  initial,
  pending,
  submitLabel,
  onSubmit,
}: {
  initial: ProductDraft;
  pending?: boolean;
  submitLabel: string;
  onSubmit: (draft: ProductDraft) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const valid =
    draft.name.trim().length > 0 &&
    Number(draft.price) > 0 &&
    draft.description.trim().length > 0 &&
    draft.imageUrl.trim().length > 0;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSubmit(draft);
      }}
    >
      <label className="flex flex-col gap-1.5">
        <Label htmlFor="p-name">Название</Label>
        <Input
          id="p-name"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <Label htmlFor="p-cat">Категория</Label>
        <select
          id="p-cat"
          className="h-11 rounded-xl bg-surface px-3 text-base shadow-(--shadow-border)"
          value={draft.category}
          onChange={(e) =>
            setDraft({ ...draft, category: e.target.value as CategorySlug })
          }
        >
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.title}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <Label htmlFor="p-price">Цена, ₸</Label>
          <Input
            id="p-price"
            inputMode="numeric"
            value={draft.price}
            onChange={(e) => setDraft({ ...draft, price: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <Label htmlFor="p-stock">Остаток</Label>
          <Input
            id="p-stock"
            inputMode="numeric"
            value={draft.stock}
            onChange={(e) => setDraft({ ...draft, stock: e.target.value })}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <Label htmlFor="p-desc">Описание</Label>
        <Textarea
          id="p-desc"
          rows={4}
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <Label htmlFor="p-img">Фото URL</Label>
        <Input
          id="p-img"
          value={draft.imageUrl}
          onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
        />
      </label>

      {draft.imageUrl ? (
        <div className="overflow-hidden rounded-2xl">
          <div className="aspect-square max-h-48">
            <ProductImage src={draft.imageUrl} alt="" />
          </div>
        </div>
      ) : null}

      <label className="flex h-11 items-center justify-between rounded-xl bg-surface px-4 shadow-(--shadow-border)">
        <span className="text-sm font-medium">Активен</span>
        <input
          type="checkbox"
          className="size-5 accent-primary"
          checked={draft.isActive}
          onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
        />
      </label>

      <label className="flex h-11 items-center justify-between rounded-xl bg-surface px-4 shadow-(--shadow-border)">
        <span className="text-sm font-medium">Популярный</span>
        <input
          type="checkbox"
          className="size-5 accent-primary"
          checked={draft.isPopular}
          onChange={(e) => setDraft({ ...draft, isPopular: e.target.checked })}
        />
      </label>

      <Button size="lg" type="submit" disabled={!valid || pending}>
        {pending ? "Сохраняем…" : submitLabel}
      </Button>
    </form>
  );
}
