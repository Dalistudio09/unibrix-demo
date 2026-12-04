import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Admission, Answer } from "@/demos/relax/lib/catalog";

export type BookingDraft = {
  serviceId: string;
  serviceName: string;
  durationMin: number | null;
  price: number;
  answers: Record<string, Answer>;
  intakeComment: string;
  allergyDetail: string;
  admission: Admission | null;
};

type DraftState = {
  draft: BookingDraft | null;
  setDraft: (draft: BookingDraft) => void;
  patchDraft: (patch: Partial<BookingDraft>) => void;
  clearDraft: () => void;
};

export const useDraft = create<DraftState>()(
  persist(
    (set, get) => ({
      draft: null,
      setDraft: (draft) => set({ draft }),
      patchDraft: (patch) => {
        const current = get().draft;
        if (!current) return;
        set({ draft: { ...current, ...patch } });
      },
      clearDraft: () => set({ draft: null }),
    }),
    { name: "relax-booking-draft" },
  ),
);
