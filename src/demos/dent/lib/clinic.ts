import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  ANY_DOCTOR_ID,
  DOCTORS,
  SERVICES,
  doctorsFor,
  getService,
  type BookingStatus,
  type LastVisit,
  type PatientKind,
  type Pregnancy,
  type Urgency,
  type YesNo,
} from "./catalog";
import { addDaysYmd, isValidKzPhone, todayYmd } from "./format";
import type { IdentityPayload } from "./telegram";

const identitySchema = z.object({
  telegramUserId: z.string().min(1),
  initData: z.string(),
});

export type BookingRow = {
  id: number;
  code: string;
  telegramUserId: string;
  serviceId: string;
  serviceName: string;
  doctorId: string;
  doctorName: string;
  patientKind: PatientKind;
  childAge: number | null;
  urgency: Urgency;
  clientName: string;
  phone: string;
  visitDate: string;
  visitTime: string;
  durationMin: number;
  price: number | null;
  concern: string;
  allergy: YesNo;
  allergyDetail: string;
  pregnancy: Pregnancy;
  lastVisit: LastVisit;
  hasXray: YesNo;
  status: BookingStatus;
  notifySent: boolean;
  createdAt: string;
};

type DbBooking = {
  id: number;
  code: string;
  telegram_user_id: string;
  service_id: string;
  service_name: string;
  doctor_id: string;
  doctor_name: string;
  patient_kind: string;
  child_age: number | null;
  urgency: string;
  client_name: string;
  phone: string;
  visit_date: string;
  visit_time: string;
  duration_min: number;
  price: number | null;
  concern: string;
  allergy: string;
  allergy_detail: string;
  pregnancy: string;
  last_visit: string;
  has_xray: string;
  status: string;
  notify_sent: boolean | string | number;
  created_at: string;
};

function asBool(v: boolean | string | number): boolean {
  return v === true || v === "t" || v === "true" || v === 1;
}

async function resolve(payload: IdentityPayload) {
  const { resolveIdentity } = await import("./telegram-auth.server");
  const { getBotToken } = await import("./bot.server");
  return resolveIdentity(payload, getBotToken() || null);
}

function mapBooking(row: DbBooking): BookingRow {
  return {
    id: Number(row.id),
    code: String(row.code),
    telegramUserId: String(row.telegram_user_id),
    serviceId: row.service_id,
    serviceName: row.service_name,
    doctorId: row.doctor_id,
    doctorName: row.doctor_name,
    patientKind: row.patient_kind as PatientKind,
    childAge: row.child_age == null ? null : Number(row.child_age),
    urgency: row.urgency as Urgency,
    clientName: row.client_name,
    phone: row.phone,
    visitDate: row.visit_date,
    visitTime: row.visit_time,
    durationMin: Number(row.duration_min),
    price: row.price == null ? null : Number(row.price),
    concern: row.concern,
    allergy: row.allergy as YesNo,
    allergyDetail: row.allergy_detail,
    pregnancy: row.pregnancy as Pregnancy,
    lastVisit: row.last_visit as LastVisit,
    hasXray: row.has_xray as YesNo,
    status: String(row.status).trim() as BookingStatus,
    notifySent: asBool(row.notify_sent),
    createdAt: typeof row.created_at === "string" ? row.created_at : String(row.created_at),
  };
}

const BOOKING_SELECT = `
  id, code, telegram_user_id, service_id, service_name, doctor_id, doctor_name,
  patient_kind, child_age, urgency, client_name, phone, visit_date, visit_time,
  duration_min, price, concern, allergy, allergy_detail, pregnancy, last_visit,
  has_xray, status, notify_sent, created_at
`;

async function seedOccupied() {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const count = await sql<{ n: number }>`select count(*)::int as n from dent_bookings`;
  if ((count[0]?.n ?? 0) > 0) return;

  const d1 = addDaysYmd(todayYmd(), 1);
  const d2 = addDaysYmd(todayYmd(), 2);
  const seeds = [
    { doctor: DOCTORS[0], date: d1, time: "10:00", service: SERVICES[1] },
    { doctor: DOCTORS[1], date: d1, time: "11:00", service: SERVICES[2] },
    { doctor: DOCTORS[2], date: d2, time: "14:00", service: SERVICES[4] },
  ];

  for (const s of seeds) {
    const inserted = await sql<{ id: number }>`
      insert into dent_bookings (
        code, telegram_user_id, service_id, service_name, doctor_id, doctor_name,
        patient_kind, child_age, urgency, client_name, phone, visit_date, visit_time,
        duration_min, price, concern, allergy, allergy_detail, pregnancy, last_visit,
        has_xray, status
      ) values (
        ${"pending"},
        ${"seed"},
        ${s.service.id},
        ${s.service.name},
        ${s.doctor.id},
        ${s.doctor.name},
        ${"adult"},
        ${null},
        ${"planned"},
        ${"Демо"},
        ${"+7 700 000 00 00"},
        ${s.date},
        ${s.time},
        ${s.service.durationMin},
        ${s.service.price},
        ${"демо-слот"},
        ${"no"},
        ${""},
        ${"na"},
        ${"unknown"},
        ${"no"},
        ${"confirmed"}
      )
      returning id
    `;
    const id = inserted[0]?.id;
    if (id) {
      const code = String(1000 + id);
      await sql`update dent_bookings set code = ${code} where id = ${id}`;
    }
  }
}

async function takenRows(date: string) {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  return sql<{ doctor_id: string; visit_time: string }>`
    select doctor_id, visit_time from dent_bookings
    where visit_date = ${date} and status <> ${"cancelled"}
  `;
}

function isSlotTaken(
  rows: { doctor_id: string; visit_time: string }[],
  serviceId: string,
  doctorId: string,
  time: string,
): boolean {
  const atTime = rows.filter((r) => r.visit_time === time).map((r) => r.doctor_id);
  if (doctorId !== ANY_DOCTOR_ID) return atTime.includes(doctorId);
  const candidates = doctorsFor(serviceId);
  if (candidates.length === 0) return true;
  return candidates.every((d) => atTime.includes(d.id));
}

async function assignDoctor(serviceId: string, doctorId: string, date: string, time: string) {
  const candidates =
    doctorId === ANY_DOCTOR_ID
      ? doctorsFor(serviceId)
      : doctorsFor(serviceId).filter((d) => d.id === doctorId);
  if (candidates.length === 0) throw new Error("Для этой услуги нет врача.");
  const rows = await takenRows(date);
  const free = candidates.find((d) => !rows.some((r) => r.doctor_id === d.id && r.visit_time === time));
  if (!free) throw new Error("Это время уже занято.");
  return free;
}

export const listServices = createServerFn({ method: "GET" }).handler(async () => SERVICES);

export const listTakenSlots = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        serviceId: z.string().min(1),
        doctorId: z.string().min(1),
        date: z.string().min(8),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    await seedOccupied();
    const rows = await takenRows(data.date);
    const times = [...new Set(rows.map((r) => r.visit_time))];
    return times.filter((t) => isSlotTaken(rows, data.serviceId, data.doctorId, t));
  });

export const createBooking = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        identity: identitySchema,
        serviceId: z.string().min(1),
        doctorId: z.string().min(1),
        patientKind: z.enum(["adult", "child"]),
        childAge: z.number().int().min(1).max(17).nullable(),
        visitDate: z.string().min(8),
        visitTime: z.string().min(4),
        urgency: z.enum(["planned", "pain"]),
        name: z.string().trim().min(1).max(80),
        phone: z.string().trim().min(6).max(30),
        concern: z.string().trim().min(1).max(1000),
        allergy: z.enum(["yes", "no"]),
        allergyDetail: z.string().max(200),
        pregnancy: z.enum(["no", "yes", "na"]),
        lastVisit: z.enum(["year", "more", "unknown"]),
        hasXray: z.enum(["yes", "no"]),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    if (!isValidKzPhone(data.phone)) {
      throw new Error("Укажите телефон: +7 и 10 цифр.");
    }
    const service = getService(data.serviceId);
    if (!service) throw new Error("Услуга недоступна.");
    if (data.patientKind === "child" && data.childAge == null) {
      throw new Error("Укажите возраст ребёнка.");
    }
    if (data.allergy === "yes" && !data.allergyDetail.trim()) {
      throw new Error("Укажите, на что аллергия.");
    }

    await seedOccupied();
    const doctor = await assignDoctor(
      service.id,
      data.doctorId,
      data.visitDate,
      data.visitTime,
    );

    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    let inserted: { id: number }[];
    try {
      inserted = await sql<{ id: number }>`
        insert into dent_bookings (
          code, telegram_user_id, service_id, service_name, doctor_id, doctor_name,
          patient_kind, child_age, urgency, client_name, phone, visit_date, visit_time,
          duration_min, price, concern, allergy, allergy_detail, pregnancy, last_visit,
          has_xray, status
        ) values (
          ${"pending"},
          ${identity.telegramUserId},
          ${service.id},
          ${service.name},
          ${doctor.id},
          ${doctor.name},
          ${data.patientKind},
          ${data.patientKind === "child" ? data.childAge : null},
          ${data.urgency},
          ${data.name},
          ${data.phone},
          ${data.visitDate},
          ${data.visitTime},
          ${service.durationMin},
          ${service.price},
          ${data.concern.trim()},
          ${data.allergy},
          ${data.allergy === "yes" ? data.allergyDetail.trim() : ""},
          ${data.pregnancy},
          ${data.lastVisit},
          ${data.hasXray},
          ${"new"}
        )
        returning id
      `;
    } catch {
      throw new Error("Это время уже занято.");
    }

    const id = inserted[0]?.id;
    if (!id) throw new Error("Не удалось сохранить заявку.");
    const code = String(1000 + id);
    await sql`update dent_bookings set code = ${code} where id = ${id}`;

    const { notifyAdmin } = await import("./notify.server");
    const sent = await notifyAdmin({
      code,
      serviceName: service.name,
      durationMin: service.durationMin,
      price: service.price,
      doctorName: doctor.name,
      patientKind: data.patientKind,
      childAge: data.patientKind === "child" ? data.childAge : null,
      urgency: data.urgency,
      clientName: data.name,
      phone: data.phone,
      visitDate: data.visitDate,
      visitTime: data.visitTime,
      concern: data.concern,
      allergy: data.allergy,
      allergyDetail: data.allergyDetail,
      pregnancy: data.pregnancy,
      lastVisit: data.lastVisit,
      hasXray: data.hasXray,
    });
    if (sent) {
      await sql`update dent_bookings set notify_sent = ${true} where id = ${id}`;
    }

    return { code, status: "new" as const, doctorName: doctor.name };
  });

export const listMyBookings = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ identity: identitySchema }).parse(input))
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    await seedOccupied();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql.query<DbBooking>(
      `select ${BOOKING_SELECT} from dent_bookings where telegram_user_id = $1 order by created_at desc`,
      [identity.telegramUserId],
    );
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
    const rows = await sql.query<DbBooking>(
      `select ${BOOKING_SELECT} from dent_bookings where code = $1 limit 1`,
      [data.code],
    );
    const booking = rows[0] ? mapBooking(rows[0]) : null;
    if (!booking) return null;
    if (!identity.isAdmin && booking.telegramUserId !== identity.telegramUserId) {
      return null;
    }
    return booking;
  });

export const listAdminBookings = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ identity: identitySchema }).parse(input))
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { requireAdmin } = await import("./telegram-auth.server");
    requireAdmin(identity);
    await seedOccupied();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql.query<DbBooking>(
      `select ${BOOKING_SELECT} from dent_bookings order by created_at desc`,
    );
    return rows.map(mapBooking);
  });

export const updateBookingStatus = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        identity: identitySchema,
        id: z.number().int(),
        status: z.enum(["new", "confirmed", "visit", "cancelled"]),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const identity = await resolve(data.identity);
    const { requireAdmin } = await import("./telegram-auth.server");
    requireAdmin(identity);
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`update dent_bookings set status = ${data.status} where id = ${data.id}`;
    return { ok: true };
  });

export const rememberWebAppUrl = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ origin: z.string().url().max(300) }).parse(input))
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
      insert into dent_clinic_settings (key, value)
      values (${"webapp_url"}, ${origin})
      on conflict (key) do update set value = excluded.value
    `;
    try {
      const { ensureWebhook } = await import("./bot.server");
      await ensureWebhook(origin);
    } catch {
      // Webhook is best-effort; /api/telegram GET can retry.
    }
    return { ok: true };
  });

export { getService, doctorsFor };
