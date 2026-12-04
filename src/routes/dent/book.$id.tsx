import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/demos/dent/components/app-shell";
import { Button } from "@/demos/dent/components/ui/button";
import { Input } from "@/demos/dent/components/ui/input";
import { Label } from "@/demos/dent/components/ui/label";
import {
  ANY_DOCTOR_ID,
  durationLabel,
  getService,
  priceLabel,
  doctorsFor,
  type PatientKind,
  type Urgency,
} from "@/demos/dent/lib/catalog";
import {
  formatKzPhone,
  formatVisitDate,
  futureSlots,
  isValidKzPhone,
  upcomingDays,
} from "@/demos/dent/lib/format";
import { listTakenSlots } from "@/demos/dent/lib/clinic";
import { useDraft } from "@/demos/dent/store/draft";
import { useTelegram } from "@/demos/dent/components/telegram-provider";
import { haptic } from "@/demos/dent/lib/telegram";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dent/book/$id")({
  component: BookPage,
});

type Step = "doctor" | "patient" | "slot" | "urgency" | "contact";

const STEPS: Step[] = ["doctor", "patient", "slot", "urgency", "contact"];
const STEP_TITLE: Record<Step, string> = {
  doctor: "Врач",
  patient: "Пациент",
  slot: "Дата и время",
  urgency: "Срочность",
  contact: "Контакты",
};

function NameInput({ seed }: { seed: string }) {
  return (
    <Input
      id="name"
      name="clientName"
      defaultValue={seed}
      required
      autoComplete="name"
      autoCorrect="off"
      autoCapitalize="words"
      spellCheck={false}
      enterKeyHint="next"
    />
  );
}

function PhoneInput({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial || "+7");
  return (
    <Input
      id="phone"
      name="phone"
      type="tel"
      inputMode="numeric"
      autoComplete="tel"
      placeholder="+7 700 123 45 67"
      maxLength={16}
      value={value}
      onChange={(e) => setValue(formatKzPhone(e.target.value))}
      required
    />
  );
}

function BookPage() {
  const { id } = Route.useParams();
  const service = getService(id);
  const navigate = useNavigate();
  const { firstName } = useTelegram();
  const saved = useDraft((s) => s.draft);
  const setDraft = useDraft((s) => s.setDraft);
  const doctors = useMemo(() => (service ? doctorsFor(service.id) : []), [service]);

  const [step, setStep] = useState<Step>("doctor");
  const [doctorId, setDoctorId] = useState(
    saved?.serviceId === id ? saved.doctorId : ANY_DOCTOR_ID,
  );
  const [patientKind, setPatientKind] = useState<PatientKind>(
    saved?.serviceId === id ? saved.patientKind : service?.id === "kids" ? "child" : "adult",
  );
  const [childAge, setChildAge] = useState(
    saved?.serviceId === id && saved.childAge != null ? String(saved.childAge) : "",
  );
  const [date, setDate] = useState(saved?.serviceId === id ? saved.visitDate : upcomingDays()[0] ?? "");
  const [time, setTime] = useState(saved?.serviceId === id ? saved.visitTime : "");
  const [urgency, setUrgency] = useState<Urgency>(
    saved?.serviceId === id ? saved.urgency : "planned",
  );
  const [taken, setTaken] = useState<string[]>([]);
  const [error, setError] = useState("");

  const days = useMemo(() => upcomingDays(10), []);
  const slots = useMemo(() => futureSlots(date), [date]);

  useEffect(() => {
    if (!service || !date) return;
    let cancelled = false;
    listTakenSlots({ data: { serviceId: service.id, doctorId, date } })
      .then((list) => {
        if (!cancelled) setTaken(list);
      })
      .catch(() => {
        if (!cancelled) setTaken([]);
      });
    return () => {
      cancelled = true;
    };
  }, [service, doctorId, date]);

  if (!service) {
    return (
      <AppShell title="Запись" backTo="/dent">
        <p className="text-muted">Такой услуги нет.</p>
      </AppShell>
    );
  }

  const stepIndex = STEPS.indexOf(step);
  const doctorName =
    doctorId === ANY_DOCTOR_ID
      ? "Первый свободный"
      : (doctors.find((d) => d.id === doctorId)?.name ?? "Первый свободный");

  function goNext() {
    setError("");
    if (step === "doctor") {
      setStep("patient");
      return;
    }
    if (step === "patient") {
      if (patientKind === "child") {
        const age = Number(childAge);
        if (!Number.isInteger(age) || age < 1 || age > 17) {
          setError("Укажите возраст от 1 до 17.");
          return;
        }
      }
      setStep("slot");
      return;
    }
    if (step === "slot") {
      if (!date || !time) {
        setError("Выберите дату и время.");
        return;
      }
      if (taken.includes(time)) {
        setError("Это время уже занято.");
        return;
      }
      setStep("urgency");
      return;
    }
    if (step === "urgency") {
      setStep("contact");
    }
  }

  function goBack() {
    setError("");
    const prev = STEPS[stepIndex - 1];
    if (prev) setStep(prev);
    else navigate({ to: "/dent" });
  }

  return (
    <AppShell title="Запись" backTo={stepIndex === 0 ? "/" : undefined}>
      <div className="overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-card)]">
        <img src={service.photo} alt="" className="aspect-video w-full object-cover" />
        <div className="px-4 py-3">
          <p className="font-display text-xl font-medium leading-snug">{service.name}</p>
          <p className="mt-1 text-sm text-muted">
            {durationLabel(service.durationMin)} · {priceLabel(service)}
          </p>
        </div>
      </div>

      <div className="mt-5 flex gap-1.5" aria-hidden="true">
        {STEPS.map((s, i) => (
          <span
            key={s}
            className={cn(
              "h-1 flex-1 rounded-full",
              i <= stepIndex ? "bg-primary" : "bg-surface-2",
            )}
          />
        ))}
      </div>
      <p className="mt-3 text-sm font-medium text-muted">
        {stepIndex + 1} из {STEPS.length} · {STEP_TITLE[step]}
      </p>

      {step === "doctor" ? (
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              haptic("light");
              setDoctorId(ANY_DOCTOR_ID);
              setTime("");
            }}
            className={cn(
              "choice btn-press rounded-2xl px-4 py-3 text-left",
              doctorId === ANY_DOCTOR_ID && "choice-on",
            )}
          >
            <p className="font-medium">Первый свободный</p>
            <p
              className={cn(
                "mt-0.5 text-sm",
                doctorId === ANY_DOCTOR_ID ? "text-primary-fg/80" : "text-muted",
              )}
            >
              Кто свободен в выбранный час
            </p>
          </button>
          {doctors.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                haptic("light");
                setDoctorId(d.id);
                setTime("");
              }}
              className={cn(
                "choice btn-press flex items-center gap-3 rounded-2xl px-4 py-3 text-left",
                doctorId === d.id && "choice-on",
              )}
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-medium",
                  doctorId === d.id ? "bg-primary-fg/15 text-primary-fg" : "bg-surface-2 text-fg",
                )}
              >
                {d.initials}
              </span>
              <span>
                <p className="font-medium">{d.name}</p>
                <p
                  className={cn(
                    "text-sm",
                    doctorId === d.id ? "text-primary-fg/80" : "text-muted",
                  )}
                >
                  {d.role}
                </p>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {step === "patient" ? (
        <div className="mt-4">
          <div className="grid grid-cols-2 gap-2">
            {(["adult", "child"] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  haptic("light");
                  setPatientKind(kind);
                }}
                className={cn(
                  "choice btn-press h-12 rounded-xl text-sm font-medium",
                  patientKind === kind && "choice-on",
                )}
              >
                {kind === "adult" ? "Взрослый" : "Ребёнок"}
              </button>
            ))}
          </div>
          {patientKind === "child" ? (
            <div className="mt-4 space-y-2">
              <Label htmlFor="age">Возраст</Label>
              <Input
                id="age"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="лет"
                value={childAge}
                onChange={(e) => setChildAge(e.target.value.replace(/\D/g, "").slice(0, 2))}
                required
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {step === "slot" ? (
        <div className="mt-4 space-y-4">
          <div>
            <Label>Дата</Label>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {days.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    haptic("light");
                    setDate(d);
                    setTime("");
                  }}
                  className={cn(
                    "choice btn-press h-14 rounded-xl px-1 text-xs font-medium leading-tight",
                    date === d && "choice-on",
                  )}
                >
                  {formatVisitDate(d)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Время</Label>
            {slots.length === 0 ? (
              <p className="mt-2 text-sm text-muted">На сегодня свободных слотов уже нет.</p>
            ) : (
              <div className="mt-2 grid grid-cols-4 gap-2">
                {slots.map((t) => {
                  const busy = taken.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        if (busy) return;
                        haptic("light");
                        setTime(t);
                      }}
                      className={cn(
                        "choice btn-press h-11 rounded-xl text-sm font-medium tabular-nums",
                        time === t && !busy && "choice-on",
                        busy && "choice-off",
                      )}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {step === "urgency" ? (
        <div className="mt-4 grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => {
              haptic("light");
              setUrgency("planned");
            }}
            className={cn(
              "choice btn-press rounded-2xl px-4 py-4 text-left",
              urgency === "planned" && "choice-on",
            )}
          >
            <p className="font-medium">Планово</p>
            <p
              className={cn(
                "mt-0.5 text-sm",
                urgency === "planned" ? "text-primary-fg/80" : "text-muted",
              )}
            >
              Осмотр, гигиена, плановое лечение
            </p>
          </button>
          <button
            type="button"
            onClick={() => {
              haptic("light");
              setUrgency("pain");
            }}
            className={cn(
              "choice btn-press rounded-2xl px-4 py-4 text-left",
              urgency === "pain" && "choice-on",
            )}
          >
            <p className="font-medium">Болит сейчас</p>
            <p
              className={cn(
                "mt-0.5 text-sm",
                urgency === "pain" ? "text-primary-fg/80" : "text-muted",
              )}
            >
              Острая боль — клиника увидит заявку сразу
            </p>
          </button>
          {urgency === "pain" ? (
            <p className="pt-1 text-sm leading-relaxed text-muted">
              Если отёк, температура или сильная боль — лучше позвонить в клинику.
            </p>
          ) : null}
        </div>
      ) : null}

      {step === "contact" ? (
        <form
          className="mt-4 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            const fd = new FormData(e.currentTarget);
            const name = String(fd.get("clientName") ?? "").trim();
            const phone = String(fd.get("phone") ?? "").trim();
            if (!name) {
              setError("Укажите имя.");
              return;
            }
            if (!isValidKzPhone(phone)) {
              setError("Укажите телефон: +7 и 10 цифр.");
              return;
            }
            setDraft({
              serviceId: service.id,
              serviceName: service.name,
              durationMin: service.durationMin,
              price: service.price,
              doctorId,
              doctorName,
              patientKind,
              childAge: patientKind === "child" ? Number(childAge) : null,
              visitDate: date,
              visitTime: time,
              urgency,
              name,
              phone: formatKzPhone(phone),
            });
            haptic("success");
            navigate({ to: "/dent/intake" });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="name">Имя</Label>
            <NameInput seed={saved?.serviceId === id ? saved.name : firstName} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Телефон</Label>
            <PhoneInput initial={saved?.serviceId === id ? saved.phone : ""} />
          </div>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <div className="mt-2 flex flex-col gap-2">
            <Button type="submit">К короткому опросу</Button>
            <Button type="button" variant="secondary" onClick={goBack}>
              Назад
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-8 flex flex-col gap-2">
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <Button onClick={goNext}>Далее</Button>
          {stepIndex > 0 ? (
            <Button variant="secondary" onClick={goBack}>
              Назад
            </Button>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}
