import { getSql } from "@/lib/db";
import type { Lead, LeadInput, LeadStatus, PropertyType, StayKind } from "./types";
import {
  isLeadStatus,
  isStayKind,
  LEAD_STATUSES,
  PROPERTY_TYPES,
  STAY_KINDS,
} from "./types";

type LeadRow = {
  id: number;
  intent: string;
  stay_kind: string;
  property_type: string;
  rooms: string;
  budget: string;
  district: string;
  check_in: string;
  duration: string;
  guests: string;
  pets: string;
  office_people: string;
  legal_address: string;
  name: string;
  phone: string;
  comment: string;
  listing_id: string;
  telegram_user_id: string;
  telegram_username: string;
  status: string;
  created_at: string | Date;
};

function asIso(value: string | Date): string {
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  return String(value);
}

function mapLead(row: LeadRow): Lead {
  const stayRaw = row.stay_kind || row.intent;
  const stay: StayKind = isStayKind(stayRaw) ? stayRaw : "long";
  const status = isLeadStatus(row.status) ? row.status : "new";
  return {
    id: Number(row.id),
    stay,
    propertyType: row.property_type as PropertyType,
    rooms: row.rooms,
    budget: row.budget,
    district: row.district,
    checkIn: row.check_in,
    duration: row.duration,
    guests: row.guests,
    pets: row.pets,
    officePeople: row.office_people,
    legalAddress: row.legal_address,
    name: row.name,
    phone: row.phone,
    comment: row.comment,
    listingId: row.listing_id,
    telegramUserId: row.telegram_user_id,
    telegramUsername: row.telegram_username,
    status,
    createdAt: asIso(row.created_at),
  };
}

export function validateLeadInput(raw: LeadInput): LeadInput {
  if (!STAY_KINDS.includes(raw.stay)) throw new Error("invalid_stay");
  if (!(PROPERTY_TYPES as readonly string[]).includes(raw.propertyType)) {
    throw new Error("invalid_type");
  }
  const name = raw.name.trim();
  const phone = raw.phone.trim();
  if (name.length < 2) throw new Error("invalid_name");
  if (phone.length < 10) throw new Error("invalid_phone");
  if (!raw.checkIn.trim()) throw new Error("invalid_checkin");
  if (!raw.duration.trim()) throw new Error("invalid_duration");
  if (!raw.guests.trim()) throw new Error("invalid_guests");
  if (!raw.pets) throw new Error("invalid_pets");
  if (raw.propertyType === "office") {
    if (!raw.officePeople.trim()) throw new Error("invalid_office");
    if (!raw.legalAddress) throw new Error("invalid_legal");
  }
  return {
    ...raw,
    name,
    phone,
    district: raw.district.trim().slice(0, 80),
    budget: raw.budget.trim().slice(0, 80),
    comment: raw.comment.trim().slice(0, 800),
    listingId: raw.listingId.trim().slice(0, 64),
    guests: raw.guests.trim().slice(0, 20),
    officePeople: raw.officePeople.trim().slice(0, 20),
    checkIn: raw.checkIn.trim().slice(0, 32),
  };
}

export async function insertLead(
  input: LeadInput,
  identity: { telegramUserId: string; telegramUsername: string },
): Promise<Lead> {
  const data = validateLeadInput(input);
  const sql = await getSql();
  const rows = await sql<LeadRow>`
    insert into riel_leads (
      intent, stay_kind, property_type, rooms, budget, district,
      check_in, duration, guests, pets, office_people, legal_address,
      name, phone, comment, listing_id,
      telegram_user_id, telegram_username, status
    ) values (
      ${data.stay}, ${data.stay}, ${data.propertyType}, ${data.rooms}, ${data.budget},
      ${data.district}, ${data.checkIn}, ${data.duration}, ${data.guests}, ${data.pets},
      ${data.officePeople}, ${data.legalAddress}, ${data.name}, ${data.phone},
      ${data.comment}, ${data.listingId}, ${identity.telegramUserId},
      ${identity.telegramUsername}, ${"new"}
    )
    returning *
  `;
  const row = rows[0];
  if (!row) throw new Error("insert_failed");
  return mapLead(row);
}

export async function listLeadsFromDb(status?: LeadStatus): Promise<Lead[]> {
  const sql = await getSql();
  const rows = status
    ? await sql<LeadRow>`
        select * from riel_leads where status = ${status} order by created_at desc
      `
    : await sql<LeadRow>`
        select * from riel_leads order by created_at desc
      `;
  return rows.map(mapLead);
}

export async function getLeadFromDb(id: number): Promise<Lead | null> {
  const sql = await getSql();
  const rows = await sql<LeadRow>`select * from riel_leads where id = ${id} limit 1`;
  const row = rows[0];
  return row ? mapLead(row) : null;
}

export async function updateLeadStatusDb(
  id: number,
  status: LeadStatus,
): Promise<Lead | null> {
  if (!LEAD_STATUSES.includes(status)) throw new Error("invalid_status");
  const sql = await getSql();
  const rows = await sql<LeadRow>`
    update riel_leads set status = ${status} where id = ${id} returning *
  `;
  const row = rows[0];
  return row ? mapLead(row) : null;
}
