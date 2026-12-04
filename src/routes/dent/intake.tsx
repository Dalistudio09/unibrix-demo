import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/demos/dent/components/app-shell";
import { Button } from "@/demos/dent/components/ui/button";
import { Input } from "@/demos/dent/components/ui/input";
import { Label } from "@/demos/dent/components/ui/label";
import { Textarea } from "@/demos/dent/components/ui/textarea";
import { CLINIC_PHONE } from "@/demos/dent/lib/constants";
import type { LastVisit, Pregnancy, YesNo } from "@/demos/dent/lib/catalog";
import { createBooking } from "@/demos/dent/lib/clinic";
import { useDraft } from "@/demos/dent/store/draft";
import { useTelegram } from "@/demos/dent/components/telegram-provider";
import { haptic } from "@/demos/dent/lib/telegram";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dent/intake")({
  component: IntakePage,
});

function ChoiceRow<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T | "";
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <div className={cn("grid gap-2", options.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          aria-pressed={value === opt.id}
          onClick={() => {
            haptic("light");
            onChange(opt.id);
          }}
          className={cn(
            "choice btn-press h-11 rounded-xl text-sm font-medium",
            value === opt.id && "choice-on",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function IntakePage() {
  const navigate = useNavigate();
  const { identity, ready } = useTelegram();
  const draft = useDraft((s) => s.draft);
  const intake = useDraft((s) => s.intake);
  const setIntake = useDraft((s) => s.setIntake);
  const clear = useDraft((s) => s.clear);

  const [concern, setConcern] = useState(intake.concern);
  const [allergy, setAllergy] = useState<YesNo | "">(intake.allergy);
  const [allergyDetail, setAllergyDetail] = useState(intake.allergyDetail);
  const [pregnancy, setPregnancy] = useState<Pregnancy | "">(
    intake.pregnancy || (draft?.patientKind === "child" ? "na" : ""),
  );
  const [lastVisit, setLastVisit] = useState<LastVisit | "">(intake.lastVisit);
  const [hasXray, setHasXray] = useState<YesNo | "">(intake.hasXray);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (!draft) {
    return (
      <AppShell title="Опрос" backTo="/dent">
        <p className="text-muted">Сначала выберите услугу и время.</p>
        <div className="mt-6">
          <Button onClick={() => navigate({ to: "/dent" })}>На главную</Button>
        </div>
      </AppShell>
    );
  }

  const complete =
    concern.trim().length > 0 &&
    (allergy === "yes" || allergy === "no") &&
    (allergy !== "yes" || allergyDetail.trim().length > 0) &&
    (pregnancy === "no" || pregnancy === "yes" || pregnancy === "na") &&
    (lastVisit === "year" || lastVisit === "more" || lastVisit === "unknown") &&
    (hasXray === "yes" || hasXray === "no");

  return (
    <AppShell title="Короткий опрос" backTo={`/dent/book/${draft.serviceId}`}>
      <h1 className="font-display text-3xl font-medium tracking-tight">Перед записью</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Один экран. Это не диагноз и не медкарта — врачу нужно понять, с чем вы приходите.
      </p>

      <div className="mt-6 flex flex-col gap-6">
        <div className="space-y-2">
          <Label htmlFor="concern">Что беспокоит</Label>
          <Textarea
            id="concern"
            value={concern}
            onChange={(e) => setConcern(e.target.value)}
            placeholder="Коротко своими словами"
            maxLength={1000}
            required
          />
        </div>

        <fieldset>
          <legend className="mb-3 text-base leading-snug text-fg">
            Аллергия на анестезию или лекарства
          </legend>
          <ChoiceRow
            value={allergy}
            options={[
              { id: "no", label: "Нет" },
              { id: "yes", label: "Да" },
            ]}
            onChange={(id) => {
              setAllergy(id);
              if (id === "no") setAllergyDetail("");
            }}
          />
          {allergy === "yes" ? (
            <div className="mt-3 space-y-2">
              <Label htmlFor="allergy-detail">На что именно</Label>
              <Input
                id="allergy-detail"
                value={allergyDetail}
                onChange={(e) => setAllergyDetail(e.target.value)}
                maxLength={200}
                required
              />
            </div>
          ) : null}
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-base leading-snug text-fg">Беременность</legend>
          <ChoiceRow
            value={pregnancy}
            options={[
              { id: "no", label: "Нет" },
              { id: "yes", label: "Да" },
              { id: "na", label: "Не применимо" },
            ]}
            onChange={setPregnancy}
          />
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-base leading-snug text-fg">Последний визит</legend>
          <ChoiceRow
            value={lastVisit}
            options={[
              { id: "year", label: "До года" },
              { id: "more", label: "Больше года" },
              { id: "unknown", label: "Не помню" },
            ]}
            onChange={setLastVisit}
          />
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-base leading-snug text-fg">Есть снимок</legend>
          <ChoiceRow
            value={hasXray}
            options={[
              { id: "yes", label: "Да" },
              { id: "no", label: "Нет" },
            ]}
            onChange={setHasXray}
          />
        </fieldset>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-subtle">
        Это запись, не диагноз. Острые состояния — лучше позвонить в клинику.
        {` ${CLINIC_PHONE}.`}
      </p>

      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}

      <div className="mt-6">
        <Button
          disabled={!complete || pending || !ready}
          onClick={async () => {
            setError("");
            if (!complete || !ready) return;
            setIntake({
              concern,
              allergy,
              allergyDetail,
              pregnancy,
              lastVisit,
              hasXray,
            });
            setPending(true);
            try {
              const result = await createBooking({
                data: {
                  identity,
                  serviceId: draft.serviceId,
                  doctorId: draft.doctorId,
                  patientKind: draft.patientKind,
                  childAge: draft.childAge,
                  visitDate: draft.visitDate,
                  visitTime: draft.visitTime,
                  urgency: draft.urgency,
                  name: draft.name,
                  phone: draft.phone,
                  concern,
                  allergy: allergy as YesNo,
                  allergyDetail,
                  pregnancy: pregnancy as Pregnancy,
                  lastVisit: lastVisit as LastVisit,
                  hasXray: hasXray as YesNo,
                },
              });
              haptic("success");
              clear();
              await navigate({ to: "/dent/success/$code", params: { code: result.code } });
            } catch (err) {
              setError(err instanceof Error ? err.message : "Не получилось отправить заявку.");
              haptic("error");
            } finally {
              setPending(false);
            }
          }}
        >
          {pending ? "Отправляем…" : "Отправить заявку"}
        </Button>
      </div>
    </AppShell>
  );
}
