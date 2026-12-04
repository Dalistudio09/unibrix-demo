import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  LEAD_STATUSES,
  PROPERTY_TYPES,
  STAY_KINDS,
  type LeadInput,
} from "./types";

const sessionInput = z.object({
  initData: z.string(),
});

const leadInput = z.object({
  stay: z.enum(STAY_KINDS),
  propertyType: z.enum(PROPERTY_TYPES),
  rooms: z.string(),
  budget: z.string(),
  district: z.string(),
  checkIn: z.string(),
  duration: z.string(),
  guests: z.string(),
  pets: z.string(),
  officePeople: z.string(),
  legalAddress: z.string(),
  name: z.string(),
  phone: z.string(),
  comment: z.string(),
  listingId: z.string(),
  initData: z.string(),
});

export const getSession = createServerFn({ method: "POST" })
  .validator(sessionInput)
  .handler(async ({ data }) => {
    const { resolveSession } = await import("./telegram.server");
    return resolveSession(data.initData);
  });

export const submitLead = createServerFn({ method: "POST" })
  .validator(leadInput)
  .handler(async ({ data }) => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { originFromRequest, parseInitData, notifyAdmin } = await import(
      "./telegram.server"
    );
    const { insertLead } = await import("./leads.server");
    const user = parseInitData(data.initData);
    const payload: LeadInput = {
      stay: data.stay,
      propertyType: data.propertyType,
      rooms: data.rooms,
      budget: data.budget,
      district: data.district,
      checkIn: data.checkIn,
      duration: data.duration,
      guests: data.guests,
      pets: data.pets,
      officePeople: data.officePeople,
      legalAddress: data.legalAddress,
      name: data.name,
      phone: data.phone,
      comment: data.comment,
      listingId: data.listingId,
      initData: data.initData,
    };
    const lead = await insertLead(payload, {
      telegramUserId: user ? String(user.id) : "",
      telegramUsername: user?.username ?? "",
    });
    const origin = originFromRequest(getRequest());
    try {
      const notified = await notifyAdmin(lead, origin);
      if (!notified.ok) {
        console.error("[riel] notify admin not delivered", notified.description);
      }
    } catch (error) {
      console.error("[riel] notify admin failed", error);
    }
    return { id: lead.id };
  });

export const listLeads = createServerFn({ method: "POST" })
  .validator(
    z.object({
      initData: z.string(),
      status: z.enum(LEAD_STATUSES).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdmin } = await import("./telegram.server");
    const { listLeadsFromDb } = await import("./leads.server");
    assertAdmin(data.initData);
    return listLeadsFromDb(data.status);
  });

export const getLead = createServerFn({ method: "POST" })
  .validator(
    z.object({
      initData: z.string(),
      id: z.number(),
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdmin } = await import("./telegram.server");
    const { getLeadFromDb } = await import("./leads.server");
    assertAdmin(data.initData);
    return getLeadFromDb(data.id);
  });

export const updateLeadStatus = createServerFn({ method: "POST" })
  .validator(
    z.object({
      initData: z.string(),
      id: z.number(),
      status: z.enum(LEAD_STATUSES),
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdmin } = await import("./telegram.server");
    const { updateLeadStatusDb } = await import("./leads.server");
    assertAdmin(data.initData);
    return updateLeadStatusDb(data.id, data.status);
  });
