export type ServiceId =
  | "exam"
  | "hygiene"
  | "treatment"
  | "whitening"
  | "kids"
  | "implant";

export type ServiceDef = {
  id: ServiceId;
  name: string;
  description: string;
  photo: string;
  durationMin: number;
  price: number | null;
  sortOrder: number;
};

export type DoctorDef = {
  id: string;
  name: string;
  role: string;
  initials: string;
  services: ServiceId[];
};

export const ANY_DOCTOR_ID = "any";

export const SERVICES: ServiceDef[] = [
  {
    id: "exam",
    name: "Осмотр и консультация",
    description: "Врач осмотрит и составит план. Лечение на осмотре, не заранее.",
    photo: "/demos/dent/categories/exam.jpg",
    durationMin: 30,
    price: null,
    sortOrder: 10,
  },
  {
    id: "hygiene",
    name: "Гигиена",
    description: "Профессиональная чистка эмали и межзубных промежутков.",
    photo: "/demos/dent/categories/hygiene.jpg",
    durationMin: 60,
    price: 22000,
    sortOrder: 20,
  },
  {
    id: "treatment",
    name: "Лечение",
    description: "Кариес, каналы, восстановление — объём после осмотра.",
    photo: "/demos/dent/categories/treatment.jpg",
    durationMin: 45,
    price: null,
    sortOrder: 30,
  },
  {
    id: "whitening",
    name: "Отбеливание",
    description: "Кабинетное отбеливание. Демо-цена за сеанс.",
    photo: "/demos/dent/categories/whitening.jpg",
    durationMin: 90,
    price: 48000,
    sortOrder: 40,
  },
  {
    id: "kids",
    name: "Детский приём",
    description: "Спокойный приём для ребёнка. План после осмотра.",
    photo: "/demos/dent/categories/kids.jpg",
    durationMin: 30,
    price: null,
    sortOrder: 50,
  },
  {
    id: "implant",
    name: "Имплантация — консультация",
    description: "Разбор показаний и этапов. Это консультация, не операция.",
    photo: "/demos/dent/categories/implant.jpg",
    durationMin: 40,
    price: null,
    sortOrder: 60,
  },
];

export const DOCTORS: DoctorDef[] = [
  {
    id: "aliya",
    name: "Алия Нурланова",
    role: "Терапевт",
    initials: "АН",
    services: ["exam", "hygiene", "treatment", "whitening", "kids"],
  },
  {
    id: "erlan",
    name: "Ерлан Сатыбалдин",
    role: "Хирург",
    initials: "ЕС",
    services: ["exam", "treatment", "implant", "whitening"],
  },
  {
    id: "madina",
    name: "Мадина Касымова",
    role: "Детский стоматолог",
    initials: "МК",
    services: ["kids", "exam", "hygiene", "treatment"],
  },
];

export function getService(id: string): ServiceDef | undefined {
  return SERVICES.find((s) => s.id === id);
}

export function doctorsFor(serviceId: string): DoctorDef[] {
  return DOCTORS.filter((d) => d.services.includes(serviceId as ServiceId));
}

export function getDoctor(id: string): DoctorDef | undefined {
  return DOCTORS.find((d) => d.id === id);
}

export function formatKzt(amount: number): string {
  return `${amount.toLocaleString("ru-RU").replace(/,/g, "\u00a0")} ₸`;
}

export function priceLabel(service: ServiceDef): string {
  if (service.price == null) return "стоимость после осмотра";
  return formatKzt(service.price);
}

export function durationLabel(minutes: number): string {
  return `${minutes} мин`;
}

export const STATUS_LABEL: Record<string, string> = {
  new: "новая",
  confirmed: "подтверждена",
  visit: "приём",
  cancelled: "отмена",
};

export const URGENCY_LABEL: Record<string, string> = {
  planned: "планово",
  pain: "болит сейчас",
};

export const PATIENT_LABEL: Record<string, string> = {
  adult: "взрослый",
  child: "ребёнок",
};

export const PREGNANCY_LABEL: Record<string, string> = {
  no: "нет",
  yes: "да",
  na: "не применимо",
};

export const LAST_VISIT_LABEL: Record<string, string> = {
  year: "до года",
  more: "больше года",
  unknown: "не помню",
};

export const YES_NO_LABEL: Record<string, string> = {
  yes: "да",
  no: "нет",
};

export type BookingStatus = "new" | "confirmed" | "visit" | "cancelled";
export type Urgency = "planned" | "pain";
export type PatientKind = "adult" | "child";
export type Pregnancy = "no" | "yes" | "na";
export type LastVisit = "year" | "more" | "unknown";
export type YesNo = "yes" | "no";
