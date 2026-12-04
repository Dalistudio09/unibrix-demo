export type Answer = "yes" | "no" | "unsure";

export type ServiceVariant = {
  durationMin: number | null;
  price: number;
};

export type ServiceDef = {
  id: string;
  name: string;
  description: string;
  popular: boolean;
  strongImpact: boolean;
  sortOrder: number;
  variants: ServiceVariant[];
};

export const CATALOG: ServiceDef[] = [
  {
    id: "general-body",
    name: "Общий массаж тела",
    description:
      "Спокойная проработка всего тела. Снимает накопленное напряжение и даёт телу выдохнуть.",
    popular: true,
    strongImpact: false,
    sortOrder: 10,
    variants: [
      { durationMin: 60, price: 17000 },
      { durationMin: 90, price: 19000 },
      { durationMin: 120, price: 25000 },
    ],
  },
  {
    id: "anticellulite",
    name: "Антицеллюлитный массаж",
    description:
      "Более плотная работа с бёдрами, животом и зонами, где ткань держит напряжение. Темп выше, чем у расслабляющего массажа.",
    popular: true,
    strongImpact: true,
    sortOrder: 20,
    variants: [{ durationMin: 60, price: 16000 }],
  },
  {
    id: "four-hands",
    name: "Королевский массаж в четыре руки",
    description:
      "Два мастера работают синхронно. Глубокое расслабление за один час — без суеты и лишних слов.",
    popular: true,
    strongImpact: true,
    sortOrder: 30,
    variants: [{ durationMin: 60, price: 30000 }],
  },
  {
    id: "honey",
    name: "Медовый массаж",
    description:
      "Тёплый мёд и скользящие движения. Мягко разогревает кожу и помогает телу отпустить день.",
    popular: false,
    strongImpact: false,
    sortOrder: 40,
    variants: [{ durationMin: 60, price: 15000 }],
  },
  {
    id: "chocolate",
    name: "Шоколадный массаж",
    description:
      "Какао и спокойный ритм. Тёплый, обволакивающий сеанс — когда хочется тишины и мягкости.",
    popular: false,
    strongImpact: false,
    sortOrder: 50,
    variants: [{ durationMin: 60, price: 15000 }],
  },
  {
    id: "sports",
    name: "Спортивно-силовой массаж",
    description:
      "Глубже и плотнее обычного. Для мышц после нагрузки и для тех, кому нужен сильный нажим.",
    popular: false,
    strongImpact: true,
    sortOrder: 60,
    variants: [
      { durationMin: 60, price: 20000 },
      { durationMin: 90, price: 25000 },
    ],
  },
  {
    id: "myofascial",
    name: "Миофасциальный массаж",
    description:
      "Медленная точная работа с глубокими слоями. Без спешки — туда, где тело держит зажим.",
    popular: false,
    strongImpact: true,
    sortOrder: 70,
    variants: [{ durationMin: 40, price: 12000 }],
  },
  {
    id: "bamboo",
    name: "Массаж бамбуковыми палочками",
    description:
      "Палочки задают другой ритм и давление. Хорошо разминает спину, бёдра и крупные мышцы.",
    popular: false,
    strongImpact: true,
    sortOrder: 80,
    variants: [{ durationMin: 40, price: 15000 }],
  },
  {
    id: "stone",
    name: "Стоун-терапия",
    description:
      "Тёплые камни и спокойные движения. Тепло остаётся в теле после сеанса.",
    popular: false,
    strongImpact: true,
    sortOrder: 90,
    variants: [{ durationMin: null, price: 15000 }],
  },
  {
    id: "fire",
    name: "Огненный массаж",
    description:
      "Короткий ритуал с контролируемым пламенем над кожей. Ощущение тепла — без контакта огня с телом.",
    popular: false,
    strongImpact: true,
    sortOrder: 100,
    variants: [{ durationMin: 60, price: 14000 }],
  },
  {
    id: "relaxing",
    name: "Расслабляющий массаж",
    description:
      "Мягкий темп, тёплое масло, тишина. Чтобы выключить голову и дать телу отдых.",
    popular: true,
    strongImpact: false,
    sortOrder: 15,
    variants: [{ durationMin: 60, price: 14000 }],
  },
  {
    id: "back",
    name: "Массаж спины",
    description:
      "Шея, лопатки, поясница. Точечно туда, где обычно собирается рабочий день.",
    popular: true,
    strongImpact: false,
    sortOrder: 25,
    variants: [
      { durationMin: 30, price: 9000 },
      { durationMin: 60, price: 12000 },
    ],
  },
  {
    id: "legs",
    name: "Массаж ног",
    description: "Стопы, икры, бёдра. Лёгкость после долгого дня на ногах.",
    popular: false,
    strongImpact: false,
    sortOrder: 110,
    variants: [{ durationMin: 30, price: 10000 }],
  },
  {
    id: "head",
    name: "Массаж головы",
    description:
      "Кожа головы, шея, виски. Короткий сеанс, после которого проще выдохнуть.",
    popular: false,
    strongImpact: false,
    sortOrder: 120,
    variants: [{ durationMin: 20, price: 6000 }],
  },
  {
    id: "cupping",
    name: "Массаж банками",
    description:
      "Вакуумные банки по спине и проблемным зонам. Ощутимо и коротко.",
    popular: false,
    strongImpact: true,
    sortOrder: 130,
    variants: [{ durationMin: null, price: 5000 }],
  },
  {
    id: "neck",
    name: "Массаж шейно-воротниковой зоны",
    description: "Шея, плечи, верх спины. Для тех, кто много сидит за столом.",
    popular: false,
    strongImpact: false,
    sortOrder: 140,
    variants: [{ durationMin: 20, price: 6000 }],
  },
  {
    id: "face-silver",
    name: "Массаж лица + серебряная маска",
    description:
      "Аккуратный массаж лица и серебряная маска. Кожа после сеанса выглядит спокойнее.",
    popular: false,
    strongImpact: false,
    sortOrder: 150,
    variants: [{ durationMin: 45, price: 12000 }],
  },
  {
    id: "lifting-decollete",
    name: "Лифтинг массаж зоны декольте и лица",
    description:
      "Более плотная работа с лицом и декольте. Акцент на тонус — без обещаний чуда.",
    popular: false,
    strongImpact: true,
    sortOrder: 160,
    variants: [{ durationMin: 60, price: 15000 }],
  },
];

export const INTAKE_QUESTIONS = [
  {
    id: "fever",
    text: "Есть ли сейчас температура, острое воспаление или плохое самочувствие?",
    kind: "red" as const,
  },
  {
    id: "heart",
    text: "Есть ли высокое давление, проблемы с сердцем или сосудами?",
    kind: "yellow" as const,
  },
  {
    id: "thrombosis",
    text: "Есть ли варикоз, тромбоз или сильные отёки?",
    kind: "red" as const,
  },
  {
    id: "skin",
    text: "Есть ли повреждения кожи, сыпь, раны в зоне массажа?",
    kind: "red" as const,
  },
  {
    id: "surgery",
    text: "Была ли недавно операция или серьёзная травма?",
    kind: "red" as const,
  },
  {
    id: "pregnancy",
    text: "Есть ли беременность?",
    kind: "pregnancy" as const,
  },
  {
    id: "meds",
    text: "Принимаете ли сейчас сильные препараты?",
    kind: "yellow" as const,
  },
] as const;

export type QuestionId = (typeof INTAKE_QUESTIONS)[number]["id"];
export type Admission = "green" | "yellow" | "red";

const PAIN_RE = /бол[ьяие]|болит|ноет|ломит|тянущ|острая боль|сильная боль/i;

export function evaluateAdmission(input: {
  answers: Record<string, Answer>;
  intakeComment: string;
  strongImpact: boolean;
}): Admission {
  let yellow = false;

  for (const q of INTAKE_QUESTIONS) {
    const answer = input.answers[q.id];
    if (!answer) continue;
    if (answer === "unsure") yellow = true;
    if (answer !== "yes") continue;

    if (q.kind === "red") return "red";
    if (q.kind === "yellow") yellow = true;
    if (q.kind === "pregnancy") {
      if (input.strongImpact) return "red";
      yellow = true;
    }
  }

  if (input.intakeComment.trim() && PAIN_RE.test(input.intakeComment)) {
    yellow = true;
  }

  return yellow ? "yellow" : "green";
}

export function formatKzt(amount: number): string {
  return `${amount.toLocaleString("ru-RU").replace(/,/g, "\u00a0")} ₸`;
}

export function formatDuration(minutes: number | null): string | null {
  if (minutes == null) return null;
  return `${minutes} мин`;
}

export function priceFrom(service: ServiceDef): number {
  return Math.min(...service.variants.map((v) => v.price));
}

export function durationLabel(service: ServiceDef): string {
  const mins = service.variants
    .map((v) => v.durationMin)
    .filter((m): m is number => m != null);
  if (mins.length === 0) return "";
  const unique = [...new Set(mins)].sort((a, b) => a - b);
  if (unique.length === 1) return `${unique[0]} мин`;
  return `${unique[0]}–${unique[unique.length - 1]} мин`;
}

export const ADMISSION_LABEL: Record<Admission, string> = {
  green: "можно",
  yellow: "проверить",
  red: "на подтверждении",
};

export const ADMISSION_COLOR_LABEL: Record<Admission, string> = {
  green: "зелёный",
  yellow: "жёлтый",
  red: "красный",
};

export const STATUS_LABEL: Record<string, string> = {
  new: "новая",
  confirmed: "подтверждена",
  done: "проведена",
  cancelled: "отменена",
};

export const QUESTION_SHORT: Record<string, string> = {
  fever: "Температура / воспаление",
  heart: "Давление / сердце",
  thrombosis: "Варикоз / тромбоз / отёки",
  skin: "Повреждения кожи",
  surgery: "Операция / травма",
  pregnancy: "Беременность",
  meds: "Сильные препараты",
  allergy: "Аллергия",
};

export const ANSWER_LABEL: Record<Answer, string> = {
  yes: "Да",
  no: "Нет",
  unsure: "Не уверен",
};

export function uniqueVariants(variants: ServiceVariant[]): ServiceVariant[] {
  const seen = new Set<string>();
  return variants.filter((v) => {
    const key = `${v.durationMin ?? "x"}-${v.price}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function withAllergyNote(
  comment: string,
  allergy: Answer | undefined,
  detail: string,
): string {
  const parts: string[] = [];
  if (allergy === "yes" && detail.trim()) {
    parts.push(`Аллергия: ${detail.trim()}`);
  }
  if (comment.trim()) parts.push(comment.trim());
  return parts.join(". ");
}
