import {
  BARBERS,
  BOOKING_STATUSES,
  SERVICES,
  STUDIO_IMAGE,
  TIME_SLOTS,
  type BarberId,
  type BarberRecord,
  type BookingStatus,
  type ServiceId,
  type ServiceRecord,
} from "./content";

export {
  BARBERS,
  BOOKING_STATUSES,
  SERVICES,
  STUDIO_IMAGE,
  TIME_SLOTS,
  type BarberId,
  type BarberRecord,
  type BookingStatus,
  type ServiceId,
  type ServiceRecord,
};

export function getService(id: string) {
  return SERVICES.find((item) => item.id === id);
}

export function getBarber(id: string) {
  return BARBERS.find((item) => item.id === id);
}

export function barbersForService(serviceId: string): BarberRecord[] {
  const service = getService(serviceId);
  if (!service) return [];
  return BARBERS.filter((barber) =>
    (service.barberIds as string[]).includes(barber.id),
  );
}

export function barberDoesService(barber: BarberRecord, serviceId: ServiceId) {
  return (barber.serviceIds as string[]).includes(serviceId);
}

export function statusLabel(status: string) {
  return BOOKING_STATUSES.find((item) => item.id === status)?.label ?? status;
}

export function isBookingStatus(value: string): value is BookingStatus {
  return BOOKING_STATUSES.some((item) => item.id === value);
}

export function isTimeSlot(value: string) {
  return (TIME_SLOTS as readonly string[]).includes(value);
}
