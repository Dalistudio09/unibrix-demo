import type { LeadStatus, PropertyType, StayKind } from "./types";

export const APP_NAME = "Riel";

export const copy = {
  brand: "Riel",
  brandDot: "Riel.",
  homeLine: "Долгосрочная и посуточная аренда. Заявка или слот на просмотр.",
  legal: "Это заявка. Договор и предоплата — с агентом.",
  catalogNote: "Подборка агента, не база города.",
  objects: "Объекты",
  desk: "Стол",
  leads: "Стол",
  back: "Назад",
  send: "Отправить заявку",
  sending: "Отправляем…",
  thanksTitle: "Заявка у агента",
  thanksBody:
    "Подборка или слот на просмотр придут в этот чат. Договор и предоплата — отдельно.",
  thanksHome: "На главную",
  wantThis: "Хочу этот",
  matchMe: "Подберите мне",
  contacts: "Анкета",
  name: "Имя",
  namePlaceholder: "Как к вам обращаться",
  phone: "Телефон",
  comment: "Комментарий",
  commentPlaceholder: "Этаж, парковка, сроки — что важно",
  district: "Район",
  districtPlaceholder: "Самал, Орбита, центр…",
  type: "Тип",
  rooms: "Комнаты",
  budget: "Бюджет, ₸",
  budgetCustom: "Своя сумма, ₸",
  checkIn: "Дата заезда",
  duration: "Срок",
  guests: "Сколько человек",
  pets: "Можно с животными",
  officePeople: "На сколько человек офис",
  legalAddress: "Нужен юр. адрес",
  filter: "Фильтр",
  show: "Смотреть",
  lockedTitle: "Только для агента",
  lockedBody:
    "Стол открывается в Telegram у аккаунта агента. Клиенту этот экран не показывается.",
  emptyLeads:
    "Пока нет заявок. Как только клиент оставит задачу — она появится здесь и в боте.",
  botHint: "Уведомления приходят агенту. Поля токена в приложении нет.",
  status: "Статус",
  all: "Все",
  previewAdmin: "Превью: вы видите стол как агент.",
  startText: "Riel\nАренда квартир, домов и офисов\nНадолго и посуточно",
  startButton: "Смотреть объекты",
  errorGeneric: "Не отправилось. Попробуйте ещё раз.",
  errorPhone: "Введите телефон в формате +7",
  errorName: "Напишите имя",
  errorRequired: "Заполните обязательные поля",
  perMonth: "₸ / мес.",
  perNight: "₸ / сут.",
} as const;

export const stays: Record<StayKind, { label: string; lead: string }> = {
  long: {
    label: "Надолго",
    lead: "Долгосрочная аренда",
  },
  daily: {
    label: "Посуточно",
    lead: "Краткосрок",
  },
};

export const propertyTypes: Record<PropertyType, string> = {
  apartment: "Квартира",
  house: "Дом",
  office: "Офис",
};

export const rooms: Record<string, string> = {
  studio: "Студия",
  "1": "1",
  "2": "2",
  "3+": "3+",
};

export const pets: Record<string, string> = {
  yes: "Да",
  no: "Нет",
};

export const legalAddress: Record<string, string> = {
  yes: "Да",
  no: "Нет",
};

export const longDurations = [
  { id: "6m", label: "Полгода" },
  { id: "1y", label: "Год" },
  { id: "open", label: "Пока не знаю" },
] as const;

export const dailyDurations = [
  { id: "1-3", label: "1–3 суток" },
  { id: "week", label: "Неделя" },
  { id: "dates", label: "Свои даты" },
] as const;

export const durationLabel: Record<string, string> = {
  "6m": "полгода",
  "1y": "год",
  open: "срок открыт",
  "1-3": "1–3 суток",
  week: "неделя",
  dates: "свои даты",
};

export const statuses: Record<LeadStatus, string> = {
  new: "Новая",
  in_progress: "В работе",
  viewing: "Просмотр",
  booked: "Бронь",
  declined: "Отказ",
};

export const longBudgetForks = [
  { id: "to150", label: "до 150 тыс." },
  { id: "150-250", label: "150–250" },
  { id: "250-350", label: "250–350" },
  { id: "350+", label: "350+" },
] as const;

export const dailyBudgetForks = [
  { id: "to15", label: "до 15 тыс." },
  { id: "15-25", label: "15–25" },
  { id: "25-40", label: "25–40" },
  { id: "40+", label: "40+" },
] as const;

export const forkLabel: Record<string, string> = {
  to150: "до 150 тыс. ₸ / мес.",
  "150-250": "150–250 тыс. ₸ / мес.",
  "250-350": "250–350 тыс. ₸ / мес.",
  "350+": "350+ тыс. ₸ / мес.",
  to15: "до 15 тыс. ₸ / сут.",
  "15-25": "15–25 тыс. ₸ / сут.",
  "25-40": "25–40 тыс. ₸ / сут.",
  "40+": "40+ тыс. ₸ / сут.",
};
