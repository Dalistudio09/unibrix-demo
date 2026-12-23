/**
 * Витрина Unibrix Mini App. Тексты, цены и контакты — как на https://www.unibrix.ai.
 * Демо открываются внутри этого приложения.
 */

export const site = {
  name: "Unibrix",
  domain: "unibrix.ai",
  url: "https://www.unibrix.ai",
  title: "Unibrix — приложения, Telegram-боты и сайты для бизнеса",
  description:
    "Студия цифровых решений для малого и среднего бизнеса. Мобильные приложения, Telegram-боты и Mini App, сайты. Алматы, Астана и удалённо. Запуск от 7 дней.",
  telegram: "https://t.me/unibrix",
  telegramHandle: "@unibrix",
  telegramBot: "https://t.me/unibrixbot",
  telegramBotHandle: "@unibrixbot",
} as const;

export const contacts = {
  telegram: {
    label: "Telegram",
    href: "https://t.me/unibrix",
    text: "@unibrix",
  },
  telegramBot: {
    label: "Бот",
    href: "https://t.me/unibrixbot",
    text: "@unibrixbot",
  },
  email: {
    label: "Email",
    href: "mailto:unibrix.ai@gmail.com",
    text: "unibrix.ai@gmail.com",
  },
  phone: {
    label: "WhatsApp",
    href: "https://wa.me/77787152517",
    text: "+7 778 715 25 17",
  },
  instagram: {
    label: "Instagram",
    href: "https://www.instagram.com/unibrix.ai",
    text: "@unibrix.ai",
  },
} as const;

export const heroLines = [
  "Приложения Play Market / App Store",
  "Telegram боты и mini app",
  "Сайты личного бренда и компании",
  "Интернет магазин со связкой 1С",
  "Настройка рекламной кампании",
] as const;

export const hero = {
  title: heroLines.join(". "),
  subtitle: "Запуск от 7 дней. Найдём решение под ваш бюджет и задачи.",
  primaryCta: "Обсудить проект",
  secondaryCta: "Попробовать демо",
};

export const heroFacts = ["от 7 дней", "Оплата этапами", "Работаем по всему Казахстану"] as const;

export const services = [
  {
    id: "apps",
    slug: "apps",
    title: "Мобильные приложения",
    line: "Android и iOS: запись, доставка, лояльность и внутренние сервисы.",
    priceId: "app",
  },
  {
    id: "telegram",
    slug: "telegram",
    title: "Telegram-боты и Mini App",
    line: "Запись, магазин, анкета и аренда — клиент остаётся в Telegram.",
    priceId: "bot-faq",
  },
  {
    id: "websites",
    slug: "websites",
    title: "Сайты и интернет-магазины",
    line: "Лендинг, корпоративный сайт или витрина с заказом.",
    priceId: "landing",
  },
] as const;

export const liveDemo = {
  title: "Живое демо",
  body: "Откройте Unibrix Mini App в Telegram и попробуйте готовые решения: запись, магазин, анкета, аренда.",
  cta: "Открыть Mini App",
};

export const process = [
  { title: "Заявка", body: "Пишете задачу и бюджет. Отвечаем в тот же день." },
  { title: "Созвон и оценка", body: "Короткий разговор: что нужно клиенту и что не нужно." },
  { title: "Прототип", body: "Экраны и сценарий до разработки, чтобы не гадать." },
  { title: "Разработка", body: "Собираем продукт этапами. Видите прогресс, не отчёт." },
  { title: "Запуск", body: "Публикуем, подключаем оплату и обучаем команду." },
  { title: "Поддержка", body: "Правки, новые сценарии и сопровождение после запуска." },
] as const;

export type Price = {
  id: string;
  title: string;
  from: number;
  monthly?: boolean;
  group: "telegram" | "web" | "app" | "care";
};

export const prices: Price[] = [
  { id: "bot-faq", title: "Telegram-бот (заявки, ответы на вопросы)", from: 40000, group: "telegram" },
  { id: "bot-crm", title: "Telegram-бот с записью и CRM", from: 80000, group: "telegram" },
  { id: "bot-shop", title: "Telegram-бот с оплатой или магазином", from: 120000, group: "telegram" },
  { id: "miniapp", title: "Telegram Mini App", from: 200000, group: "telegram" },
  { id: "landing", title: "Лендинг", from: 70000, group: "web" },
  { id: "corporate", title: "Корпоративный сайт", from: 150000, group: "web" },
  { id: "shop", title: "Интернет-магазин", from: 200000, group: "web" },
  { id: "app", title: "Мобильное приложение iOS + Android", from: 400000, group: "app" },
  { id: "app-pay", title: "Приложение с оплатой и админкой", from: 700000, group: "app" },
  { id: "care", title: "Поддержка и сопровождение", from: 10000, monthly: true, group: "care" },
];

export const priceNotes = [
  "Точную стоимость считаем после короткого созвона",
  "Оплата этапами",
] as const;

export function formatFrom(amount: number, monthly = false): string {
  const n = new Intl.NumberFormat("ru-RU").format(amount);
  return monthly ? `от ${n} ₸ в месяц` : `от ${n} ₸`;
}

export function serviceFrom(priceId: string) {
  const price = prices.find((item) => item.id === priceId);
  return price ? formatFrom(price.from) : "";
}

export const why = [
  { title: "Быстрый запуск", body: "Первый рабочий контур — от 7 дней, не квартал согласований." },
  { title: "Работаем с малым бизнесом", body: "Говорим на языке салона, магазина и сервиса, не корпорации." },
  { title: "Поддержка после запуска", body: "Не исчезаем в день сдачи. Сопровождение — отдельный понятный формат." },
  { title: "Живые демо до оплаты", body: "Mini App можно открыть и пройти сценарий до договора." },
] as const;

export const faq = {
  title: "Частые вопросы",
  items: [
    {
      q: "Какие сроки?",
      a: "Простой бот или лендинг — от 7 дней. Mini App, магазин и приложение зависят от сценария: срок называем после созвона, не «когда-нибудь».",
    },
    {
      q: "Как устроена оплата?",
      a: "Оплата этапами: старт, прототип, разработка, запуск. Не просим всю сумму вперёд.",
    },
    {
      q: "Кто владеет кодом?",
      a: "После оплаты этапа код и доступы — ваши. Мы не держим продукт в заложниках.",
    },
    {
      q: "Есть поддержка после запуска?",
      a: "Да. Сопровождение — от 10 000 ₸ в месяц: правки, мониторинг и небольшие доработки.",
    },
    {
      q: "Чем Telegram лучше WhatsApp для записи?",
      a: "WhatsApp остаётся перепиской. В Telegram клиент сам выбирает слот, видит статус и получает напоминание — без администратора в каждом чате. Mini App открывается внутри мессенджера, отдельное приложение ставить не нужно.",
    },
  ],
} as const;

export const lead = {
  title: "Обсудить проект",
  body: "Имя, контакт и задача. Ответим в Telegram или WhatsApp.",
  success: "Заявка принята",
  submit: "Отправить",
  sending: "Отправка…",
  fail: "Не удалось отправить. Напишите в Telegram",
  fields: {
    name: { label: "Имя", placeholder: "Как к вам обращаться" },
    contact: { label: "Телефон или Telegram", placeholder: "+7 … или @username" },
    project: { label: "Тип проекта" },
    budget: { label: "Бюджет" },
    comment: { label: "Комментарий", placeholder: "Что нужно запустить и как сейчас принимаете клиентов" },
  },
  errors: {
    name: "Укажите имя",
    contact: "Укажите телефон или Telegram",
    project: "Выберите тип проекта",
    budget: "Выберите бюджет",
  },
} as const;

export const projectTypes = [
  "Мобильное приложение",
  "Telegram-бот",
  "Telegram Mini App",
  "Сайт",
  "Интернет-магазин",
  "Пока не уверен",
] as const;

export const budgets = [
  "до 100 тыс ₸",
  "100–300 тыс ₸",
  "300–700 тыс ₸",
  "больше 700 тыс ₸",
] as const;

export const pages = {
  apps: {
    h1: "Мобильные приложения для Android и iOS",
    intro:
      "Когда клиенту нужен свой экран: запись, доставка, бонусы или кабинет сотрудника. Делаем оба магазина приложений, не «только Android потом».",
    includesTitle: "Что входит",
    includes: [
      "Запись к мастеру или на услугу",
      "Доставка и статусы заказа",
      "Программа лояльности",
      "Внутренние сервисы для команды",
    ],
    priceIds: ["app", "app-pay"],
  },
  telegram: {
    h1: "Telegram-боты и Mini App",
    intro:
      "Клиент не ставит новое приложение. Он пишет боту или открывает Mini App: запись, витрина, анкета или объекты аренды.",
    includesTitle: "Сценарии",
    includes: ["Запись", "Магазин", "Анкеты и CRM", "Аренда"],
    priceIds: ["bot-faq", "bot-crm", "bot-shop", "miniapp"],
  },
  websites: {
    h1: "Сайты и интернет-магазины",
    intro:
      "Страница, которая объясняет услугу, или магазин, где заказ не теряется в директ. Без конструктора «на коленке» и без годового проекта.",
    includesTitle: "Что входит",
    includes: [
      "Лендинг под одну услугу",
      "Корпоративный сайт с разделами",
      "Интернет-магазин: каталог, корзина, заказ",
    ],
    priceIds: ["landing", "corporate", "shop"],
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
  kindLabel: string;
  line: string;
  photo: string;
};

export const niches: Niche[] = [
  {
    id: "lumi",
    category: "zapis",
    title: "Mini App для салона красоты",
    kindLabel: "Telegram Mini App",
    line: "Запись к мастеру",
    photo: "/showcase/lumi.jpg",
  },
  {
    id: "forge",
    category: "zapis",
    title: "Бот записи",
    kindLabel: "Telegram-бот",
    line: "Стрижка и борода",
    photo: "/showcase/forge.jpg",
  },
  {
    id: "dent",
    category: "zapis",
    title: "Стоматология",
    kindLabel: "Запись",
    line: "Запись на приём",
    photo: "/showcase/dent.jpg",
  },
  {
    id: "bloom",
    category: "shop",
    title: "Магазин в Telegram",
    kindLabel: "Магазин в Telegram",
    line: "Каталог и заказ",
    photo: "/showcase/bloom.jpg",
  },
  {
    id: "aroma",
    category: "shop",
    title: "Парфюмерия",
    kindLabel: "Магазин",
    line: "Каталог ароматов",
    photo: "/showcase/aroma.jpg",
  },
  {
    id: "relax",
    category: "anketa",
    title: "Массаж",
    kindLabel: "Заявка с анкетой",
    line: "Запись с опросом",
    photo: "/showcase/relax.jpg",
  },
  {
    id: "saffron",
    category: "anketa",
    title: "Кондитерская",
    kindLabel: "Заявка с анкетой",
    line: "Торт на дату",
    photo: "/showcase/saffron.jpg",
  },
  {
    id: "riel",
    category: "rent",
    title: "Аренда квартир и офисов в Telegram",
    kindLabel: "Telegram Mini App",
    line: "Надолго и посуточно",
    photo: "/showcase/riel.jpg",
  },
];

export const solutionPages = {
  ...pages,
  zapis: {
    h1: "Запись",
    intro: "Клиент выбирает услугу и время сам — без переписки в личке.",
    includesTitle: "Сценарии",
    includes: ["Запись"],
    priceIds: ["bot-crm", "miniapp"],
  },
  shop: {
    h1: "Магазин",
    intro: "Каталог, корзина и заказ прямо в Telegram.",
    includesTitle: "Сценарии",
    includes: ["Магазин"],
    priceIds: ["bot-shop"],
  },
  anketa: {
    h1: "Заявка с анкетой",
    intro: "Короткий опрос до записи или заказа — меньше ручных уточнений.",
    includesTitle: "Сценарии",
    includes: ["Анкеты и CRM"],
    priceIds: ["bot-crm"],
  },
  rent: {
    h1: "Аренда",
    intro: "Объекты, фильтры и заявка на просмотр в одном месте.",
    includesTitle: "Сценарии",
    includes: ["Аренда"],
    priceIds: ["miniapp"],
  },
} as const;

export function getCategory(slug: string) {
  return categories.find((item) => item.slug === slug);
}

export function getSolutionPage(slug: string) {
  if (slug in solutionPages) {
    return solutionPages[slug as keyof typeof solutionPages];
  }
  return undefined;
}

export function nichesByCategory(id: CategoryId) {
  return niches.filter((item) => item.category === id);
}

export function getNiche(id: string) {
  return niches.find((item) => item.id === id);
}

export function projectTypeForNiche(id: string) {
  const niche = getNiche(id);
  if (!niche) return "";
  if (niche.kindLabel === "Telegram-бот") return "Telegram-бот";
  if (niche.kindLabel === "Магазин в Telegram" || niche.kindLabel === "Магазин") {
    return "Telegram Mini App";
  }
  return "Telegram Mini App";
}
