import type { PropertyType, Rooms, StayKind } from "./types";

export type Listing = {
  id: string;
  title: string;
  district: string;
  city: string;
  type: PropertyType;
  rooms: Rooms;
  area: number;
  stay: StayKind;
  price: number;
  priceNote: string;
  image: string;
  blurb: string;
  facts: string[];
};

export const listings: Listing[] = [
  {
    id: "yesentay-long",
    title: "Одна комната у Есентая",
    district: "Есентай",
    city: "Алматы",
    type: "apartment",
    rooms: "1",
    area: 32,
    stay: "long",
    price: 120_000,
    priceNote: "120 000 ₸ / мес.",
    image: "/demos/riel/listings/02-yesentay.jpg",
    blurb: "Компактная однушка. Можно заезжать сразу, от полугода.",
    facts: ["32 м²", "12 этаж", "с мебелью"],
  },
  {
    id: "samal-long",
    title: "Две комнаты, Самал-2",
    district: "Самал-2",
    city: "Алматы",
    type: "apartment",
    rooms: "2",
    area: 54,
    stay: "long",
    price: 185_000,
    priceNote: "185 000 ₸ / мес.",
    image: "/demos/riel/listings/01-samal.jpg",
    blurb: "Светлая гостиная, не первый этаж. Срок от полугода.",
    facts: ["54 м²", "8 этаж", "с мебелью"],
  },
  {
    id: "zhetysu-long",
    title: "Двушка в Жетысу",
    district: "Жетысу-2",
    city: "Алматы",
    type: "apartment",
    rooms: "2",
    area: 58,
    stay: "long",
    price: 210_000,
    priceNote: "210 000 ₸ / мес.",
    image: "/demos/riel/listings/08-riviera.jpg",
    blurb: "Обычный дом, двор, парковка во дворе. Показ в будни.",
    facts: ["58 м²", "5 этаж", "от полугода"],
  },
  {
    id: "auezov-long",
    title: "Три комнаты, Ауэзов",
    district: "Ауэзовский",
    city: "Алматы",
    type: "apartment",
    rooms: "3+",
    area: 72,
    stay: "long",
    price: 235_000,
    priceNote: "235 000 ₸ / мес.",
    image: "/demos/riel/listings/10-3k.jpg",
    blurb: "Семейная квартира, стол в гостиной. Без ремонта «под ключ».",
    facts: ["72 м²", "4 этаж", "от года"],
  },
  {
    id: "kamenka-long",
    title: "Дом в Каменке",
    district: "Каменка",
    city: "Алматы",
    type: "house",
    rooms: "3+",
    area: 140,
    stay: "long",
    price: 330_000,
    priceNote: "330 000 ₸ / мес.",
    image: "/demos/riel/listings/04-kamenka.jpg",
    blurb: "Два этажа, небольшой участок. Показ по записи.",
    facts: ["140 м²", "4 сотки", "от года"],
  },
  {
    id: "taugul-long",
    title: "Дом в Таугуле",
    district: "Таугуль-1",
    city: "Алматы",
    type: "house",
    rooms: "3+",
    area: 128,
    stay: "long",
    price: 385_000,
    priceNote: "385 000 ₸ / мес.",
    image: "/demos/riel/listings/11-house.jpg",
    blurb: "Гостиная к саду, тихо. Семье, не под офис.",
    facts: ["128 м²", "3 сотки", "от года"],
  },
  {
    id: "abay-office",
    title: "Офис на Абая",
    district: "пр. Абая",
    city: "Алматы",
    type: "office",
    rooms: "1",
    area: 42,
    stay: "long",
    price: 120_000,
    priceNote: "120 000 ₸ / мес.",
    image: "/demos/riel/listings/06-abay.jpg",
    blurb: "Кабинет, отдельный вход. Возможен юр. адрес.",
    facts: ["42 м²", "1 этаж", "до 4 человек"],
  },
  {
    id: "koktem-office",
    title: "Офис в Коктеме",
    district: "Коктем-2",
    city: "Алматы",
    type: "office",
    rooms: "1",
    area: 56,
    stay: "long",
    price: 160_000,
    priceNote: "160 000 ₸ / мес.",
    image: "/demos/riel/listings/09-office-daily.jpg",
    blurb: "Два кабинета, свет. Для небольшой команды.",
    facts: ["56 м²", "2 этаж", "до 6 человек"],
  },
  {
    id: "orbita-daily",
    title: "Одна комната на сутки",
    district: "Орбита-3",
    city: "Алматы",
    type: "apartment",
    rooms: "1",
    area: 36,
    stay: "daily",
    price: 13_000,
    priceNote: "13 000 ₸ / сут.",
    image: "/demos/riel/listings/05-orbita.jpg",
    blurb: "Чисто, тихо. Можно с котом. Заезд с 14:00.",
    facts: ["36 м²", "5 этаж", "посуточно"],
  },
  {
    id: "comfort-daily",
    title: "Двушка на сутки",
    district: "ЖК Comfort",
    city: "Алматы",
    type: "apartment",
    rooms: "2",
    area: 48,
    stay: "daily",
    price: 18_000,
    priceNote: "18 000 ₸ / сут.",
    image: "/demos/riel/listings/07-comfort.jpg",
    blurb: "Кухня, бельё, двор. 1–14 суток.",
    facts: ["48 м²", "9 этаж", "1–14 суток"],
  },
  {
    id: "dostyk-daily",
    title: "Две комнаты, Достык",
    district: "Достык",
    city: "Алматы",
    type: "apartment",
    rooms: "2",
    area: 50,
    stay: "daily",
    price: 22_000,
    priceNote: "22 000 ₸ / сут.",
    image: "/demos/riel/listings/12-daily.jpg",
    blurb: "Кровать и диван, кухня в глубине. Без вечеринок.",
    facts: ["50 м²", "6 этаж", "от суток"],
  },
  {
    id: "riviera-house-daily",
    title: "Дом на выходные",
    district: "Мичурино",
    city: "Алматы",
    type: "house",
    rooms: "3+",
    area: 92,
    stay: "daily",
    price: 40_000,
    priceNote: "40 000 ₸ / сут.",
    image: "/demos/riel/listings/03-michurino.jpg",
    blurb: "Семье или компании. Столовая, тихий двор.",
    facts: ["92 м²", "от 2 суток", "без вечеринок"],
  },
];

export function listingById(id: string): Listing | undefined {
  return listings.find((item) => item.id === id);
}

export function filterListings(opts: {
  stay: StayKind;
  type?: PropertyType | "all";
  rooms?: Rooms | "all";
}): Listing[] {
  return listings.filter((item) => {
    if (item.stay !== opts.stay) return false;
    if (opts.type && opts.type !== "all" && item.type !== opts.type) return false;
    if (opts.rooms && opts.rooms !== "all" && opts.type !== "office") {
      if (item.type === "office") return false;
      if (item.rooms !== opts.rooms) return false;
    }
    return true;
  });
}
