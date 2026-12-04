import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import {
  barberDoesService,
  getBarber,
  getService,
  isTimeSlot,
  type ServiceId,
} from "@/demos/forge/lib/catalog";
import { COMMENT_MAX, NAME_MAX, content } from "@/demos/forge/lib/content";
import { formatPhoneInput, isCompletePhone, isSlotPast } from "@/demos/forge/lib/format";

const identitySchema = z.object({
  initData: z.string().optional(),
  previewId: z.string().optional(),
});

export type BookingDto = {
  id: number;
  telegramId: string;
  clientName: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  barberId: string;
  barberName: string;
  date: string;
  time: string;
  price: number;
  comment: string;
  status: string;
  createdAt: string;
};

type BookingRow = {
  id: number;
  telegram_id: string;
  client_name: string;
  phone: string;
  service_id: string;
  service_name: string;
  barber_id: string;
  barber_name: string;
  date: string;
  time: string;
  price: number;
  comment: string;
  status: string;
  created_at: Date | string;
};

function mapBooking(row: BookingRow): BookingDto {
  return {
    id: row.id,
    telegramId: row.telegram_id,
    clientName: row.client_name,
    phone: row.phone,
    serviceId: row.service_id,
    serviceName: row.service_name,
    barberId: row.barber_id,
    barberName: row.barber_name,
    date: row.date,
    time: row.time,
    price: row.price,
    comment: row.comment ?? "",
    status: row.status,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export const getBootstrap = createServerFn({ method: "POST" })
  .validator(identitySchema)
  .handler(async ({ data }) => {
    const { resolveClient, ensureTelegramWebhook } = await import(
      "@/demos/forge/lib/telegram.server"
    );
    const session = resolveClient(data);
    try {
      await ensureTelegramWebhook();
    } catch {
      // Preview / missing token — ignore.
    }
    return {
      telegramId: session.telegramId,
      isAdmin: session.isAdmin,
      firstName: session.firstName,
    };
  });

export const getTakenSlots = createServerFn({ method: "POST" })
  .validator(
    z.object({
      barberId: z.string(),
      date: z.string(),
    }),
  )
  .handler(async ({ data }) => {
    const sql = await getSql();
    const rows = await sql<{ time: string }>`
      select time from forge_bookings
      where barber_id = ${data.barberId}
        and date = ${data.date}
        and status <> 'cancelled'
    `;
    return rows.map((row) => row.time);
  });

export const createBooking = createServerFn({ method: "POST" })
  .validator(
    identitySchema.extend({
      serviceId: z.string(),
      barberId: z.string(),
      date: z.string(),
      time: z.string(),
      clientName: z.string().min(2).max(NAME_MAX),
      phone: z.string().min(5).max(32),
      comment: z.string().max(COMMENT_MAX).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { resolveClient, notifyBooking } = await import(
      "@/demos/forge/lib/telegram.server"
    );
    const session = resolveClient(data);
    const service = getService(data.serviceId);
    const barber = getBarber(data.barberId);
    if (!service) throw new Error(content.errors.serviceMissing);
    if (!barber) throw new Error(content.errors.barberMissing);
    if (!barberDoesService(barber, service.id as ServiceId)) {
      throw new Error(content.errors.barberMismatch);
    }
    if (!isTimeSlot(data.time)) {
      throw new Error(content.errors.slotGone);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || isSlotPast(data.date, data.time)) {
      throw new Error(content.errors.slotGone);
    }
    const name = data.clientName.trim();
    if (name.length < 2) throw new Error(content.errors.name);
    const phone = formatPhoneInput(data.phone);
    if (!isCompletePhone(phone)) {
      throw new Error(content.errors.phone);
    }
    const comment = (data.comment ?? "").trim().slice(0, COMMENT_MAX);

    const sql = await getSql();
    const taken = await sql<{ id: number }>`
      select id from forge_bookings
      where barber_id = ${barber.id}
        and date = ${data.date}
        and time = ${data.time}
        and status <> 'cancelled'
      limit 1
    `;
    if (taken.length > 0) {
      throw new Error(content.errors.slotTaken);
    }

    const inserted = await sql<BookingRow>`
      insert into forge_bookings (
        telegram_id, client_name, phone,
        service_id, service_name, barber_id, barber_name,
        date, time, price, comment, status
      ) values (
        ${session.telegramId}, ${name}, ${phone},
        ${service.id}, ${service.name}, ${barber.id}, ${barber.name},
        ${data.date}, ${data.time}, ${service.price},
        ${comment}, 'new'
      )
      returning *
    `;
    const row = inserted[0];
    if (!row) throw new Error(content.errors.saveFailed);
    const booking = mapBooking(row);
    try {
      await notifyBooking({
        id: booking.id,
        service_name: booking.serviceName,
        barber_name: booking.barberName,
        date: booking.date,
        time: booking.time,
        price: booking.price,
        client_name: booking.clientName,
        phone: booking.phone,
        comment: booking.comment,
        telegram_id: booking.telegramId,
      });
    } catch {
      // Заявка уже в базе — сбой Telegram не откатывает запись.
    }
    return booking;
  });

export const listAdminBookings = createServerFn({ method: "POST" })
  .validator(identitySchema.extend({ status: z.string().optional() }))
  .handler(async ({ data }) => {
    const { requireAdmin } = await import("@/demos/forge/lib/telegram.server");
    requireAdmin(data);
    const sql = await getSql();
    const status = data.status?.trim() || "";
    const rows =
      status && status !== "all"
        ? await sql<BookingRow>`
            select *
            from forge_bookings
            where status = ${status}
            order by created_at desc
          `
        : await sql<BookingRow>`
            select *
            from forge_bookings
            order by case when status = 'new' then 0 else 1 end, created_at desc
          `;
    return rows.map(mapBooking);
  });

export const updateBookingStatus = createServerFn({ method: "POST" })
  .validator(
    identitySchema.extend({
      id: z.number(),
      status: z.enum(["new", "confirmed", "done", "cancelled"]),
    }),
  )
  .handler(async ({ data }) => {
    const { requireAdmin } = await import("@/demos/forge/lib/telegram.server");
    requireAdmin(data);
    const sql = await getSql();
    const rows = await sql<BookingRow>`
      update forge_bookings set status = ${data.status}
      where id = ${data.id}
      returning *
    `;
    if (!rows[0]) throw new Error(content.errors.bookingMissing);
    return mapBooking(rows[0]);
  });
