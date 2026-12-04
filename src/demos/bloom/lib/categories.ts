import type { CategorySlug } from "./types";

export const CATEGORIES: {
  slug: CategorySlug;
  title: string;
  subtitle: string;
  image: string;
}[] = [
  {
    slug: "bouquets",
    title: "Букеты",
    subtitle: "Собраны к доставке",
    image: "/demos/bloom/products/tenderness.jpg",
  },
  {
    slug: "baskets",
    title: "Цветочные корзины",
    subtitle: "Для торжества",
    image: "/demos/bloom/products/basket-classic.jpg",
  },
  {
    slug: "sets",
    title: "Подарочные наборы",
    subtitle: "Цветы и комплимент",
    image: "/demos/bloom/products/set-for-her.jpg",
  },
  {
    slug: "toys",
    title: "Мягкие игрушки",
    subtitle: "К букету или отдельно",
    image: "/demos/bloom/products/bear-25.jpg",
  },
];

export function categoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}
