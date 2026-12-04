import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LastVisit, PatientKind, Pregnancy, Urgency, YesNo } from "@/demos/dent/lib/catalog";

export type BookingDraft = {
  serviceId: string;
  serviceName: string;
  durationMin: number;
  price: number | null;
  doctorId: string;
  doctorName: string;
  patientKind: PatientKind;
  childAge: number | null;
  visitDate: string;
  visitTime: string;
  urgency: Urgency;
  name: string;
  phone: string;
};

export type IntakeDraft = {
  concern: string;
  allergy: YesNo | "";
  allergyDetail: string;
  pregnancy: Pregnancy | "";
  lastVisit: LastVisit | "";
  hasXray: YesNo | "";
};

type DraftState = {
  draft: BookingDraft | null;
  intake: IntakeDraft;
  setDraft: (draft: BookingDraft) => void;
  patchDraft: (patch: Partial<BookingDraft>) => void;
  setIntake: (intake: IntakeDraft) => void;
  clear: () => void;
};

const emptyIntake: IntakeDraft = {
  concern: "",
  allergy: "",
  allergyDetail: "",
  pregnancy: "",
  lastVisit: "",
  hasXray: "",
};

export const useDraft = create<DraftState>()(
  persist(
    (set, get) => ({
      draft: null,
      intake: emptyIntake,
      setDraft: (draft) => set({ draft }),
      patchDraft: (patch) => {
        const current = get().draft;
        if (!current) return;
        set({ draft: { ...current, ...patch } });
      },
      setIntake: (intake) => set({ intake }),
      clear: () => set({ draft: null, intake: emptyIntake }),
    }),
    { name: "dent-booking-draft" },
  ),
);
