/**
 * Витрина Unibrix. Тексты и структура как на unibrix-app.
 * «Открыть демо» ведёт внутрь этого Mini App, а не в отдельного бота.
 */

export const site = {
  name: "Unibrix",
  telegram: "https://t.me/unibrixbot",
  telegramHandle: "@unibrixbot",
  hero: {
    title: "Готовые решения для бизнеса в Telegram",
    subtitle: "Запуск доступен небольшому бизнесу, не только сетям.",
    demoCta: "Смотреть демо",
    leadCta: "Рассчитать под мой бизнес",
  },
  howWeWorkTitle: "Как мы работаем",
  howWeWork: [
    {
      step: "1",
      title: "Смотрите демо",
      text: "Откройте готовый бот и пройдите путь клиента сами.",
    },
    {
      step: "2",
      title: "Оставляете заявку",
      text: "Имя, Telegram и ниша. Мы считаем решение под ваш бюджет.",
    },
    {
      step: "3",
      title: "Запускаем",
      text: "Настраиваем под ваш бизнес и включаем в работу.",
    },
    {
      step: "4",
      title: "Передаём и обучаем",
      text: "Доступы и короткая инструкция — дальше вы работаете сами.",
    },
  ],
  lead: {
    title: "Подберём решение под ваш бюджет. После демо напишите нишу — рассчитаем персонально.",
    successTitle: "Заявка принята",
    successText: "Мы свяжемся с вами в ближайшее время.",
    submit: "Рассчитать под мой бизнес",
  },
} as const;

export type CategoryId = "zapis" | "shop" | "anketa" | "rent";

export type Category = {
  id: CategoryId;
  slug: CategoryId;
  title: string;
  pitch: string;
};

export const categories: Category[] = [
  {
    id: "zapis",
    slug: "zapis",
    title: "Запись",
    pitch: "Клиент выбирает услугу и время сам — без переписки в личке.",
  },
  {
    id: "shop",
    slug: "shop",
    title: "Магазин",
    pitch: "Каталог, корзина и заказ прямо в Telegram.",
  },
  {
    id: "anketa",
    slug: "anketa",
    title: "Заявка с анкетой",
    pitch: "Короткий опрос до записи или заказа — меньше ручных уточнений.",
  },
  {
    id: "rent",
    slug: "rent",
    title: "Аренда",
    pitch: "Объекты, фильтры и заявка на просмотр в одном месте.",
  },
];

export type NicheId =
  | "lumi"
  | "forge"
  | "dent"
  | "bloom"
  | "aroma"
  | "relax"
  | "saffron"
  | "riel";

export type Niche = {
  id: NicheId;
  category: CategoryId;
  title: string;
  brand: string;
  line: string;
  photo: string;
};

export const niches: Niche[] = [
  {
    id: "lumi",
    category: "zapis",
    title: "Студия красоты",
    brand: "Lumi",
    line: "Запись к мастеру",
    photo: "/showcase/lumi.jpg",
  },
  {
    id: "forge",
    category: "zapis",
    title: "Барбершоп",
    brand: "Forge",
    line: "Стрижка и борода",
    photo: "/showcase/forge.jpg",
  },
  {
    id: "dent",
    category: "zapis",
    title: "Стоматология",
    brand: "Dent",
    line: "Запись на приём",
    photo: "/showcase/dent.jpg",
  },
  {
    id: "bloom",
    category: "shop",
    title: "Цветы",
    brand: "Bloom",
    line: "Каталог и заказ",
    photo: "/showcase/bloom.jpg",
  },
  {
    id: "aroma",
    category: "shop",
    title: "Парфюмерия",
    brand: "Aroma",
    line: "Каталог ароматов",
    photo: "/showcase/aroma.jpg",
  },
  {
    id: "relax",
    category: "anketa",
    title: "Массаж",
    brand: "Relax",
    line: "Запись с опросом",
    photo: "/showcase/relax.jpg",
  },
  {
    id: "saffron",
    category: "anketa",
    title: "Кондитерская",
    brand: "Saffron",
    line: "Торт на дату",
    photo: "/showcase/saffron.jpg",
  },
  {
    id: "riel",
    category: "rent",
    title: "Квартиры и офисы",
    brand: "Riel",
    line: "Надолго и посуточно",
    photo: "/showcase/riel.jpg",
  },
];

export const nicheOptions = [
  ...niches.map((item) => ({ value: item.id, label: item.title })),
  { value: "other", label: "Другое" },
];

export function getCategory(slug: string) {
  return categories.find((item) => item.slug === slug);
}

export function nichesByCategory(id: CategoryId) {
  return niches.filter((item) => item.category === id);
}

export function getNiche(id: string) {
  return niches.find((item) => item.id === id);
}
