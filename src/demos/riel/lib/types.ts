export const STAY_KINDS = ["long", "daily"] as const;
export type StayKind = (typeof STAY_KINDS)[number];

export const PROPERTY_TYPES = ["apartment", "house", "office"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const ROOM_OPTIONS = ["studio", "1", "2", "3+"] as const;
export type Rooms = (typeof ROOM_OPTIONS)[number];

export const PET_OPTIONS = ["yes", "no"] as const;
export type Pets = (typeof PET_OPTIONS)[number];

export const LEGAL_OPTIONS = ["yes", "no"] as const;

export const LEAD_STATUSES = [
  "new",
  "in_progress",
  "viewing",
  "booked",
  "declined",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export function isStayKind(value: string): value is StayKind {
  return (STAY_KINDS as readonly string[]).includes(value);
}

export function isPropertyType(value: string): value is PropertyType {
  return (PROPERTY_TYPES as readonly string[]).includes(value);
}

export function isLeadStatus(value: string): value is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(value);
}

export type LeadInput = {
  stay: StayKind;
  propertyType: PropertyType;
  rooms: string;
  budget: string;
  district: string;
  checkIn: string;
  duration: string;
  guests: string;
  pets: string;
  officePeople: string;
  legalAddress: string;
  name: string;
  phone: string;
  comment: string;
  listingId: string;
  initData: string;
};

export type Lead = {
  id: number;
  stay: StayKind;
  propertyType: PropertyType;
  rooms: string;
  budget: string;
  district: string;
  checkIn: string;
  duration: string;
  guests: string;
  pets: string;
  officePeople: string;
  legalAddress: string;
  name: string;
  phone: string;
  comment: string;
  listingId: string;
  telegramUserId: string;
  telegramUsername: string;
  status: LeadStatus;
  createdAt: string;
};

export type Session = {
  isAdmin: boolean;
  preview: boolean;
  telegramUserId: string;
};
