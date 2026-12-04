export const DEMOS = [
  { slug: "lumi", name: "Lumi", niche: "салон красоты", type: "booking", label: "Запись", tagline: "онлайн-запись" },
  { slug: "forge", name: "Forge", niche: "барбершоп", type: "booking", label: "Запись", tagline: "онлайн-запись" },
  { slug: "dent", name: "Dent", niche: "стоматология", type: "booking", label: "Запись", tagline: "запись к врачу" },
  { slug: "bloom", name: "Bloom", niche: "цветочный магазин", type: "shop", label: "Магазин", tagline: "каталог и заказ" },
  { slug: "aroma", name: "Aroma", niche: "парфюмерия", type: "shop", label: "Магазин", tagline: "магазин" },
  { slug: "relax", name: "Relax", niche: "массаж", type: "crm", label: "Анкета и CRM", tagline: "анкета и CRM" },
  { slug: "saffron", name: "Saffron", niche: "торты на заказ", type: "shop", label: "Магазин", tagline: "магазин" },
  { slug: "riel", name: "Riel", niche: "аренда", type: "rental", label: "Аренда", tagline: "бронирование" },
] as const;

export type DemoSlug = (typeof DEMOS)[number]["slug"];
export type DemoType = (typeof DEMOS)[number]["type"];

export const DEMO_FILTERS = [
  { id: "all", label: "Все" },
  { id: "booking", label: "Запись" },
  { id: "shop", label: "Магазин" },
  { id: "crm", label: "Анкета и CRM" },
  { id: "rental", label: "Аренда" },
] as const;
