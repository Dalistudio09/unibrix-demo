import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/demos/relax/components/app-shell";
import { Button } from "@/demos/relax/components/ui/button";
import { Input } from "@/demos/relax/components/ui/input";
import { Label } from "@/demos/relax/components/ui/label";
import { Textarea } from "@/demos/relax/components/ui/textarea";
import { AdmissionBadge } from "@/demos/relax/components/ui/badge";
import { formatDuration, formatKzt } from "@/demos/relax/lib/catalog";
import {
  availableSlots,
  formatKzPhone,
  formatVisitDate,
  isValidKzPhone,
  upcomingDays,
} from "@/demos/relax/lib/format";
import { createBooking, getService } from "@/demos/relax/lib/studio";
import { useDraft } from "@/demos/relax/store/draft";
import { useTelegram } from "@/demos/relax/components/telegram-provider";
import { haptic } from "@/demos/relax/lib/telegram";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/relax/book/$id")({
  loader: ({ params }) => getService({ data: { id: params.id } }),
  component: BookPage,
});

function NameInput({ seed }: { seed: string }) {
  const [value, setValue] = useState("");
  const seeded = useRef(false);

  useEffect(() => {
    if (seeded.current || !seed) return;
    setValue((current) => current || seed);
    seeded.current = true;
  }, [seed]);

  return (
    <Input
      id="name"
      name="clientName"
      value={value}
      onChange={(e) => {
        seeded.current = true;
        setValue(e.target.value);
      }}
      required
      autoComplete="name"
      autoCorrect="off"
      spellCheck={false}
    />
  );
}

function PhoneInput() {
  const [value, setValue] = useState("+7");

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
  const service = Route.useLoaderData();
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { identity, firstName, ready } = useTelegram();
  const draft = useDraft((s) => s.draft);
  const clearDraft = useDraft((s) => s.clearDraft);

  const [date, setDate] = useState(upcomingDays()[0] ?? "");
  const [time, setTime] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const days = useMemo(() => upcomingDays(14), []);
  const slots = useMemo(() => availableSlots(date), [date]);
  const admission = draft?.serviceId === id ? draft.admission : null;
  const readyDraft = Boolean(draft?.serviceId === id && admission && draft.answers);

  if (!service || !service.active) {
    return (
      <AppShell title="Запись" backTo="/relax/services">
        <p className="text-muted">Эта услуга сейчас недоступна.</p>
      </AppShell>
    );
  }

  if (!readyDraft || !draft || !admission) {
    return (
      <AppShell title="Запись" backTo={`/relax/intake/${id}`}>
        <p className="text-muted">Сначала ответьте на вопросы о самочувствии.</p>
        <div className="mt-6">
          <Button onClick={() => navigate({ to: "/relax/intake/$id", params: { id } })}>
            К опросу
          </Button>
        </div>
      </AppShell>
    );
  }

  const isRed = admission === "red";
  const duration = formatDuration(draft.durationMin);

  return (
    <AppShell title={isRed ? "Заявка мастеру" : "Запись"} backTo={`/relax/intake/${id}`}>
      <div className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-xl font-medium leading-snug">{service.name}</p>
            <p className="mt-1 text-sm text-muted">
              {duration ? `${duration} · ` : ""}
              {formatKzt(draft.price)}
            </p>
          </div>
          <AdmissionBadge admission={admission} />
        </div>
      </div>

      {admission === "green" ? (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          По ответам критичных ограничений нет. Можно выбрать дату и время.
        </p>
      ) : null}

      {admission === "yellow" ? (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Можно оставить заявку. Мастер посмотрит ответы перед подтверждением сеанса.
        </p>
      ) : null}

      {isRed ? (
        <div className="mt-4 rounded-2xl bg-danger-soft p-4">
          <p className="text-sm leading-relaxed text-danger">
            По вашим ответам запись лучше подтвердить мастеру вручную. Оставьте заявку, и
            мы напишем в Telegram.
          </p>
        </div>
      ) : null}

      <form
        className="mt-6 flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          if (!ready) return;
          const form = e.currentTarget;
          const fd = new FormData(form);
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
          if (!isRed && (!date || !time)) {
            setError("Выберите дату и время.");
            return;
          }
          setPending(true);
          try {
            const result = await createBooking({
              data: {
                identity,
                serviceId: service.id,
                durationMin: draft.durationMin,
                name,
                phone: formatKzPhone(phone),
                visitDate: isRed ? null : date,
                visitTime: isRed ? null : time,
                comment,
                answers: draft.answers,
                intakeComment: draft.intakeComment,
                allergyDetail: draft.allergyDetail ?? "",
              },
            });
            haptic("success");
            await navigate({ to: "/relax/success/$code", params: { code: result.code } });
            clearDraft();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Не получилось отправить заявку.");
            haptic("error");
          } finally {
            setPending(false);
          }
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="name">Имя</Label>
          <NameInput seed={firstName} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Телефон</Label>
          <PhoneInput />
        </div>

        {!isRed ? (
          <>
            <div className="space-y-2">
              <Label>Дата</Label>
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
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
                      "choice btn-press h-16 min-w-20 shrink-0 rounded-xl px-3 text-sm font-medium",
                      date === d && "choice-on",
                    )}
                  >
                    {formatVisitDate(d)}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Время</Label>
              {slots.length === 0 ? (
                <p className="text-sm text-muted">На сегодня свободных слотов уже нет.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {slots.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        haptic("light");
                        setTime(t);
                      }}
                      className={cn(
                        "choice btn-press h-11 min-w-16 rounded-xl px-3 text-sm font-medium tabular-nums",
                        time === t && "choice-on",
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="comment">Комментарий</Label>
          <Textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Необязательно"
            maxLength={500}
          />
        </div>

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <Button type="submit" disabled={pending}>
          {pending
            ? "Отправляем…"
            : isRed
              ? "Оставить заявку мастеру"
              : "Отправить заявку"}
        </Button>
      </form>
    </AppShell>
  );
}
