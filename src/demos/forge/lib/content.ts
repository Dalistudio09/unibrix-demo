export const content = {
  brand: {
    name: "Forge",
    nameFull: "Forge Style",
    kind: "Барбершоп",
    tagline: "Мужская стрижка, борода и классическое бритьё.",
    themeColor: "#0c0b0a",
    description:
      "Forge Style — барбершоп. Запись к мастеру: стрижка, борода, комплекс и бритьё.",
  },
  bot: {
    startText: "Forge\nБарбершоп",
    bookButton: "Записаться",
  },
  home: {
    kicker: "Барбершоп",
    title: "Forge",
    intro: "Выберите услугу — дальше барбер, день и время.",
    heroAlt: "Интерьер барбершопа Forge",
    adminLink: "Админ",
  },
  services: {
    title: "Услуга",
    chooseBarber: "Выбрать барбера",
    empty: "Сейчас нет открытых услуг.",
  },
  barbers: {
    title: "Барбер",
    choose: "Выбрать",
    empty: "Для этой услуги сейчас нет мастера.",
  },
  schedule: {
    title: "Дата и время",
    pickTime: "Выберите время",
    taken: "занято",
    next: "Далее",
  },
  contacts: {
    title: "Контакты",
    summary: "Заявка",
    name: "Имя",
    namePlaceholder: "Как к вам обращаться",
    phone: "Телефон",
    phonePlaceholder: "+7 (700) 000-00-00",
    comment: "Комментарий",
    commentPlaceholder: "Короче с боков, борода как есть",
    commentHint: "Необязательно, до 180 символов",
    submit: "Отправить заявку",
    submitting: "Отправляем…",
  },
  success: {
    title: "Заявка принята",
    body: "Заявка ушла мастеру. Если вы в Telegram — подтверждение придёт в этот чат.",
    home: "На главный",
  },
  errors: {
    name: "Напишите имя",
    phone: "Укажите телефон полностью, в формате +7",
    time: "Выберите время",
    submit: "Не удалось отправить заявку",
    session: "Сессия Telegram недействительна",
    forbidden: "Нет доступа",
    serviceMissing: "Услуга не найдена",
    barberMissing: "Барбер не найден",
    barberMismatch: "Этот барбер не выполняет выбранную услугу",
    slotGone: "Это время уже недоступно",
    slotTaken: "Это время уже занято. Выберите другой слот.",
    saveFailed: "Не удалось сохранить заявку",
    bookingMissing: "Заявка не найдена",
    loadFailed: "Не удалось загрузить заявки",
    statusFailed: "Не удалось обновить статус",
  },
  admin: {
    title: "Заявки",
    loading: "Открываем админку…",
    denied:
      "Админка доступна только администратору барбершопа.",
    backHome: "На главный",
    toShop: "К записи",
    empty: "Заявок пока нет.",
    filters: {
      all: "все",
      new: "новые",
      confirmed: "подтверждены",
      done: "выполнены",
      cancelled: "отменены",
    },
    fields: {
      service: "Услуга",
      barber: "Барбер",
      when: "Когда",
      name: "Имя",
      phone: "Телефон",
      comment: "Комментарий",
      price: "Цена",
      from: "От",
    },
    actions: {
      confirm: "Подтвердить",
      done: "Выполнена",
      cancel: "Отменить",
      reopen: "Вернуть",
    },
    dash: "—",
  },
  status: {
    new: "новая",
    confirmed: "подтверждена",
    done: "выполнена",
    cancelled: "отменена",
  },
  notice: {
    adminTitle: (id: number) => `Новая заявка #${id}`,
    clientTitle: "Forge\nЗаявка принята.",
    service: "Услуга",
    barber: "Барбер",
    when: "Когда",
    name: "Имя",
    phone: "Телефон",
    comment: "Комментарий",
    price: "Цена",
  },
  nav: {
    back: "Назад",
  },
  duration: {
    minutes: (min: number) => `${min} мин`,
    hours: (hours: number) => `${hours} ч`,
    mixed: (hours: number, min: number) => `${hours} ч ${min} мин`,
  },
} as const;

export const TIME_SLOTS = [
  "10:00",
  "11:30",
  "13:00",
  "14:30",
  "16:00",
  "17:30",
  "19:00",
] as const;

export type ServiceId = "haircut" | "beard" | "combo" | "shave";
export type BarberId = "arman" | "daniyar" | "nurlan" | "timur";
export type BookingStatus = "new" | "confirmed" | "done" | "cancelled";

export type ServiceRecord = {
  id: ServiceId;
  name: string;
  blurb: string;
  price: number;
  durationMin: number;
  image: string;
  barberIds: BarberId[];
};

export type BarberRecord = {
  id: BarberId;
  name: string;
  role: string;
  experience: string;
  photo: string;
  serviceIds: ServiceId[];
};

export const SERVICES: ServiceRecord[] = [
  {
    id: "haircut",
    name: "Стрижка",
    blurb: "Фейд, классика или укладка под форму головы.",
    price: 6000,
    durationMin: 45,
    image: "/demos/forge/images/haircut.jpg",
    barberIds: ["arman", "daniyar", "timur"],
  },
  {
    id: "beard",
    name: "Борода",
    blurb: "Контур, объём и уход за щетиной.",
    price: 4000,
    durationMin: 30,
    image: "/demos/forge/images/beard.jpg",
    barberIds: ["daniyar", "nurlan", "timur"],
  },
  {
    id: "combo",
    name: "Комплекс",
    blurb: "Стрижка и борода за один визит.",
    price: 9000,
    durationMin: 70,
    image: "/demos/forge/images/combo.jpg",
    barberIds: ["arman", "daniyar", "nurlan"],
  },
  {
    id: "shave",
    name: "Бритьё",
    blurb: "Горячее полотенце и опасная бритва.",
    price: 5000,
    durationMin: 40,
    image: "/demos/forge/images/shave.jpg",
    barberIds: ["arman", "nurlan", "timur"],
  },
];

export const BARBERS: BarberRecord[] = [
  {
    id: "arman",
    name: "Арман",
    role: "Стрижка, комплекс, бритьё",
    experience: "опыт 8 лет",
    photo: "/demos/forge/images/arman.jpg",
    serviceIds: ["haircut", "combo", "shave"],
  },
  {
    id: "daniyar",
    name: "Данияр",
    role: "Стрижка, борода, комплекс",
    experience: "опыт 5 лет",
    photo: "/demos/forge/images/daniyar.jpg",
    serviceIds: ["haircut", "beard", "combo"],
  },
  {
    id: "nurlan",
    name: "Нурлан",
    role: "Борода, бритьё, комплекс",
    experience: "опыт 7 лет",
    photo: "/demos/forge/images/nurlan.jpg",
    serviceIds: ["beard", "shave", "combo"],
  },
  {
    id: "timur",
    name: "Тимур",
    role: "Стрижка, борода, бритьё",
    experience: "опыт 4 года",
    photo: "/demos/forge/images/timur.jpg",
    serviceIds: ["haircut", "beard", "shave"],
  },
];

export const STUDIO_IMAGE = "/demos/forge/images/studio.jpg";

export const BOOKING_STATUSES: { id: BookingStatus; label: string }[] = [
  { id: "new", label: content.status.new },
  { id: "confirmed", label: content.status.confirmed },
  { id: "done", label: content.status.done },
  { id: "cancelled", label: content.status.cancelled },
];

export const COMMENT_MAX = 180;
export const NAME_MAX = 80;
export const PHONE_MASK = "+7 (000) 000-00-00";
