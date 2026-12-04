import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  CATALOG,
  evaluateAdmission,
  uniqueVariants,
  withAllergyNote,
  type Admission,
  type Answer,
  type ServiceDef,
} from "./catalog";
import type { IdentityPayload } from "./telegram";
import { isValidKzPhone } from "./format";

const identitySchema = z.object({
  telegramUserId: z.string().min(1),
  initData: z.string(),
});

const answerSchema = z.enum(["yes", "no", "unsure"]);

export type PublicService = ServiceDef & { active: boolean };

export type BookingRow = {
  id: number;
  code: string;
  telegramUserId: string;
  serviceId: string;
  serviceName: string;
  durationMin: number | null;
  price: number;
  clientName: string;
  phone: string;
  visitDate: string | null;
  visitTime: string | null;
  comment: string;
  intakeAnswers: { id: string; answer: Answer }[];
  intakeComment: string;
  admission: Admission;
  status: string;
  notifySent: boolean;
  createdAt: string;
};

type ServiceRow = {
  id: string;
  name: string;
  description: string;
  popular: boolean;
  strong_impact: boolean;
  active: boolean;
  sort_order: number;
};

type VariantRow = {
  service_id: string;
  duration_min: number | null;
  price: number;
};

function asBool(v: boolean | string | number): boolean {
  return v === true || v === "t" || v === "true" || v === 1;
}

async function getBotToken(): Promise<string | null> {
  const env =
    typeof process !== "undefined" ? process.env["TELEGRAM_BOT_TOKEN"] : undefined;
  return env && env.trim() ? env.trim() : null;
}

async function ensureSeed() {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const count = await sql<{ n: number }>`select count(*)::int as n from relax_services`;
  if ((count[0]?.n ?? 0) > 0) return;

  for (const s of CATALOG) {
    await sql`
      insert into relax_services (id, name, description, popular, strong_impact, active, sort_order)
      values (
        ${s.id},
        ${s.name},
        ${s.description},
        ${s.popular},
        ${s.strongImpact},
        ${true},
        ${s.sortOrder}
      )
      on conflict (id) do nothing
    `;
    for (const v of s.variants) {
      await sql`
        insert into relax_service_variants (service_id, duration_min, price)
        values (${s.id}, ${v.durationMin}, ${v.price})
      `;
    }
  }
}

async function loadServices(includeInactive: boolean): Promise<PublicService[]> {
  await ensureSeed();
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const services = await sql<ServiceRow>`
    select id, name, description, popular, strong_impact, active, sort_order
    from relax_services
    order by sort_order asc, name asc
  `;
  const variants = await sql<VariantRow>`
    select service_id, duration_min, price from relax_service_variants
  `;
  const byService = new Map<string, { durationMin: number | null; price: number }[]>();
  for (const v of variants) {
    const list = byService.get(v.service_id) ?? [];
    list.push({ durationMin: v.duration_min, price: v.price });
    byService.set(v.service_id, list);
  }

  return services
    .filter((s) => includeInactive || asBool(s.active))
    .map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      popular: asBool(s.popular),
      strongImpact: asBool(s.strong_impact),
      active: asBool(s.active),
      sortOrder: s.sort_order,
      variants: uniqueVariants(byService.get(s.id) ?? []).sort((a, b) => {
        if (a.durationMin == null) return 1;
        if (b.durationMin == null) return -1;
        return a.durationMin - b.durationMin;
      }),
    }));
}

function parseAnswers(raw: string): { id: string; answer: Answer }[] {
  try {
    const parsed = JSON.parse(raw) as { id: string; answer: Answer }[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapBooking(row: {
  id: number;
  code: string;
  telegram_user_id: string;
  service_id: string;
  service_name: string;
  duration_min: number | null;
  price: number;
  client_name: string;
  phone: string;
  visit_date: string | null;
  visit_time: string | null;
  comment: string;
  intake_answers: string;
  intake_comment: string;
  admission: string;
  status: string;
  notify_sent: boolean | string | number;
  created_at: string;
}): BookingRow {
  return {
    id: Number(row.id),
    code: String(row.code),
    telegramUserId: String(row.telegram_user_id),
    serviceId: row.service_id,
    serviceName: row.service_name,
    durationMin: row.duration_min,
    price: Number(row.price),
    clientName: row.client_name,
    phone: row.phone,
    visitDate: row.visit_date,
    visitTime: row.visit_time,
    comment: row.comment,
    intakeAnswers: parseAnswers(row.intake_answers),
    intakeComment: row.intake_comment,
    admission: row.admission as Admission,
    status: String(row.status).trim(),
    notifySent: asBool(row.notify_sent),
    createdAt: typeof row.created_at === "string" ? row.created_at : String(row.created_at),
  };
}

async function resolve(payload: IdentityPayload) {
  const token = await getBotToken();
  const { resolveIdentity } = await import("./telegram-auth.server");
  return resolveIdentity(payload, token);
}

export const listPublicServices = createServerFn({ method: "GET" }).handler(
  async () => loadServices(false),
);

export const listAdminServices = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ identity: identitySchema }).parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { requireAdmin } = await import("./telegram-auth.server");
    requireAdmin(identity);
    return loadServices(true);
  });

export const getService = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ id: z.string().min(1) }).parse(input))
  .handler(async ({ data }) => {
    const all = await loadServices(true);
    return all.find((s) => s.id === data.id) ?? null;
  });

export const setServiceActive = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        identity: identitySchema,
        id: z.string().min(1),
        active: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { requireAdmin } = await import("./telegram-auth.server");
    requireAdmin(identity);
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`update relax_services set active = ${data.active} where id = ${data.id}`;
    return { ok: true };
  });

export const evaluateIntakeFn = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        serviceId: z.string().min(1),
        answers: z.record(z.string(), answerSchema),
        intakeComment: z.string().max(1000),
        allergyDetail: z.string().max(200).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const services = await loadServices(true);
    const service = services.find((s) => s.id === data.serviceId);
    if (!service || !service.active) throw new Error("Услуга недоступна.");
    const intakeComment = withAllergyNote(
      data.intakeComment,
      data.answers.allergy,
      data.allergyDetail ?? "",
    );
    const admission = evaluateAdmission({
      answers: data.answers,
      intakeComment,
      strongImpact: service.strongImpact,
    });
    return { admission, strongImpact: service.strongImpact };
  });

export const createBooking = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        identity: identitySchema,
        serviceId: z.string().min(1),
        durationMin: z.number().int().positive().nullable(),
        name: z.string().trim().min(1).max(80),
        phone: z.string().trim().min(6).max(30),
        visitDate: z.string().nullable(),
        visitTime: z.string().nullable(),
        comment: z.string().max(500),
        answers: z.record(z.string(), answerSchema),
        intakeComment: z.string().max(1000),
        allergyDetail: z.string().max(200).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    if (!isValidKzPhone(data.phone)) {
      throw new Error("Укажите телефон: +7 и 10 цифр.");
    }
    const services = await loadServices(false);
    const service = services.find((s) => s.id === data.serviceId);
    if (!service) throw new Error("Услуга недоступна.");

    const variant = service.variants.find((v) => {
      if (data.durationMin == null) return v.durationMin == null;
      return v.durationMin === data.durationMin;
    });
    if (!variant) throw new Error("Выберите длительность.");

    const intakeComment = withAllergyNote(
      data.intakeComment,
      data.answers.allergy,
      data.allergyDetail ?? "",
    );
    const admission = evaluateAdmission({
      answers: data.answers,
      intakeComment,
      strongImpact: service.strongImpact,
    });

    const visitDate = admission === "red" ? null : data.visitDate;
    const visitTime = admission === "red" ? null : data.visitTime;
    if (admission !== "red" && (!visitDate || !visitTime)) {
      throw new Error("Выберите дату и время.");
    }

    const answers = Object.entries(data.answers).map(([id, answer]) => ({
      id,
      answer,
    }));

    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const inserted = await sql<{ id: number }>`
      insert into relax_bookings (
        code, telegram_user_id, service_id, service_name, duration_min, price,
        client_name, phone, visit_date, visit_time, comment,
        intake_answers, intake_comment, admission, status
      ) values (
        ${"pending"},
        ${identity.telegramUserId},
        ${service.id},
        ${service.name},
        ${variant.durationMin},
        ${variant.price},
        ${data.name},
        ${data.phone},
        ${visitDate},
        ${visitTime},
        ${data.comment.trim()},
        ${JSON.stringify(answers)},
        ${intakeComment},
        ${admission},
        ${"new"}
      )
      returning id
    `;
    const id = inserted[0]?.id;
    if (!id) throw new Error("Не удалось сохранить заявку.");
    const code = String(1000 + id);
    await sql`update relax_bookings set code = ${code} where id = ${id}`;

    const token = await getBotToken();
    const { notifyAdmin } = await import("./notify.server");
    const sent = await notifyAdmin(token, {
      code,
      serviceName: service.name,
      durationMin: variant.durationMin,
      price: variant.price,
      clientName: data.name,
      phone: data.phone,
      visitDate,
      visitTime,
      admission,
      answers,
      intakeComment,
      comment: data.comment,
    });
    if (sent) {
      await sql`update relax_bookings set notify_sent = ${true} where id = ${id}`;
    }

    return { code, admission, status: "new" as const };
  });

export const listMyBookings = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ identity: identitySchema }).parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<Parameters<typeof mapBooking>[0]>`
      select id, code, telegram_user_id, service_id, service_name, duration_min,
             price, client_name, phone, visit_date, visit_time, comment,
             intake_answers, intake_comment, admission, status, notify_sent, created_at
      from relax_bookings
      where telegram_user_id = ${identity.telegramUserId}
      order by created_at desc
    `;
    return rows.map(mapBooking);
  });

export const getBookingByCode = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ identity: identitySchema, code: z.string().min(1) }).parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<Parameters<typeof mapBooking>[0]>`
      select id, code, telegram_user_id, service_id, service_name, duration_min,
             price, client_name, phone, visit_date, visit_time, comment,
             intake_answers, intake_comment, admission, status, notify_sent, created_at
      from relax_bookings
      where code = ${data.code}
      limit 1
    `;
    const booking = rows[0] ? mapBooking(rows[0]) : null;
    if (!booking) return null;
    if (!identity.isAdmin && booking.telegramUserId !== identity.telegramUserId) {
      return null;
    }
    return booking;
  });

export const listAdminBookings = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ identity: identitySchema }).parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { requireAdmin } = await import("./telegram-auth.server");
    requireAdmin(identity);
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<Parameters<typeof mapBooking>[0]>`
      select id, code, telegram_user_id, service_id, service_name, duration_min,
             price, client_name, phone, visit_date, visit_time, comment,
             intake_answers, intake_comment, admission, status, notify_sent, created_at
      from relax_bookings
      order by created_at desc
    `;
    return rows.map(mapBooking);
  });

export const updateBookingStatus = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        identity: identitySchema,
        id: z.number().int(),
        status: z.enum(["new", "confirmed", "done", "cancelled"]),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { requireAdmin } = await import("./telegram-auth.server");
    requireAdmin(identity);
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`update relax_bookings set status = ${data.status} where id = ${data.id}`;
    return { ok: true };
  });

export const getAdminSummary = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ identity: identitySchema }).parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { requireAdmin } = await import("./telegram-auth.server");
    requireAdmin(identity);
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<Parameters<typeof mapBooking>[0]>`
      select id, code, telegram_user_id, service_id, service_name, duration_min,
             price, client_name, phone, visit_date, visit_time, comment,
             intake_answers, intake_comment, admission, status, notify_sent, created_at
      from relax_bookings
      order by created_at desc
    `;
    const all = rows.map(mapBooking);
    return {
      newCount: all.filter((b) => b.status === "new").length,
      reviewCount: all.filter(
        (b) => b.status === "new" && (b.admission === "yellow" || b.admission === "red"),
      ).length,
      newest: all.filter((b) => b.status === "new").slice(0, 8),
      review: all
        .filter(
          (b) =>
            b.status === "new" && (b.admission === "yellow" || b.admission === "red"),
        )
        .slice(0, 8),
      latest: all.slice(0, 8),
    };
  });

export const setBotToken = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        identity: identitySchema,
        token: z.string().trim().min(10).max(200),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { requireAdmin } = await import("./telegram-auth.server");
    requireAdmin(identity);
    throw new Error("Токен бота задаётся переменной TELEGRAM_BOT_TOKEN");
  });

export const rememberWebAppUrl = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ origin: z.string().url().max(300) }).parse(input),
  )
  .handler(async ({ data }) => {
    let url: URL;
    try {
      url = new URL(data.origin);
    } catch {
      return { ok: false };
    }
    if (url.protocol !== "https:") return { ok: false };
    if (
      url.hostname === "localhost" ||
      url.hostname === "127.0.0.1" ||
      url.hostname === "[::1]"
    ) {
      return { ok: false };
    }
    const origin = url.origin;
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`
      insert into relax_studio_settings (key, value)
      values (${"webapp_url"}, ${origin})
      on conflict (key) do update set value = excluded.value
    `;
    return { ok: true };
  });
