import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  SERVICES,
  STUDIO_IMAGE,
  TIME_SLOTS,
  barbersForService,
  getBarber,
  getService,
  type ServiceId,
} from "@/demos/forge/lib/catalog";
import { COMMENT_MAX, content } from "@/demos/forge/lib/content";
import {
  PHONE_DISPLAY_MAX,
  dayNumber,
  firstOpenDate,
  formatDateTime,
  formatDuration,
  formatPhoneInput,
  formatPrice,
  isCompletePhone,
  isSlotPast,
  upcomingDays,
  weekdayShort,
} from "@/demos/forge/lib/format";
import {
  createBooking,
  getBootstrap,
  getTakenSlots,
  type BookingDto,
} from "@/demos/forge/lib/forge.functions";
import { getTelegram, identityPayload, initTelegramUi } from "@/demos/forge/lib/telegram";
import { cn } from "@/lib/utils";
import { Button } from "@/demos/forge/components/ui/button";
import { AppShell } from "@/demos/forge/components/forge/app-shell";
import { Field, TextArea, TextInput } from "@/demos/forge/components/forge/field";
import { ScreenHeader } from "@/demos/forge/components/forge/screen-header";

type Screen = "home" | "barbers" | "schedule" | "contacts" | "success";

const DAYS = upcomingDays(14);
const INITIAL_DATE = firstOpenDate(DAYS, TIME_SLOTS);

export function BookingApp() {
  const navigateShowcase = useNavigate();
  const [screen, setScreen] = useState<Screen>("home");
  const [isAdmin, setIsAdmin] = useState(false);
  const [serviceId, setServiceId] = useState<ServiceId | null>(null);
  const [barberId, setBarberId] = useState<string | null>(null);
  const [date, setDate] = useState(INITIAL_DATE);
  const [time, setTime] = useState("");
  const [taken, setTaken] = useState<string[]>([]);
  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<BookingDto | null>(null);

  const service = serviceId ? getService(serviceId) : undefined;
  const barber = barberId ? getBarber(barberId) : undefined;
  const availableBarbers = serviceId ? barbersForService(serviceId) : [];

  useEffect(() => {
    initTelegramUi();
    void getBootstrap({ data: identityPayload() })
      .then((session) => {
        setIsAdmin(session.isAdmin);
        const user = getTelegram()?.initDataUnsafe?.user;
        if (user?.first_name && !clientName) {
          setClientName(user.first_name);
        }
      })
      .catch(() => {
        // Catalog still renders from the local seed.
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const tg = getTelegram();
    if (!tg) return;
    const goBack = () => goBackScreen();
    if (screen === "home") {
      const toShowcase = () => {
        void navigateShowcase({ to: "/" });
      };
      tg.BackButton.show();
      tg.BackButton.onClick(toShowcase);
      return () => {
        tg.BackButton.offClick(toShowcase);
        tg.BackButton.hide();
      };
    }
    if (screen === "success") {
      tg.BackButton.hide();
      return;
    }
    tg.BackButton.show();
    tg.BackButton.onClick(goBack);
    return () => {
      tg.BackButton.offClick(goBack);
      tg.BackButton.hide();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  useEffect(() => {
    if (!barberId || !date || screen !== "schedule") return;
    void getTakenSlots({ data: { barberId, date } })
      .then(setTaken)
      .catch(() => setTaken([]));
  }, [barberId, date, screen]);

  function resetFlow() {
    setScreen("home");
    setServiceId(null);
    setBarberId(null);
    setDate(INITIAL_DATE);
    setTime("");
    setComment("");
    setError("");
    setCreated(null);
  }

  function goBackScreen() {
    setError("");
    if (screen === "barbers") {
      setScreen("home");
      return;
    }
    if (screen === "schedule") {
      setScreen("barbers");
      return;
    }
    if (screen === "contacts") {
      setScreen("schedule");
    }
  }

  async function submit() {
    if (!service || !barber || !date || !time) return;
    if (clientName.trim().length < 2) {
      setError(content.errors.name);
      return;
    }
    if (!isCompletePhone(phone)) {
      setError(content.errors.phone);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const booking = await createBooking({
        data: {
          ...identityPayload(),
          serviceId: service.id,
          barberId: barber.id,
          date,
          time,
          clientName: clientName.trim(),
          phone: formatPhoneInput(phone),
          comment: comment.trim(),
        },
      });
      setCreated(booking);
      setScreen("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : content.errors.submit);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      {screen === "home" && (
        <HomeScreen
          isAdmin={isAdmin}
          onOpenService={(id) => {
            setError("");
            setServiceId(id);
            setBarberId(null);
            setTime("");
            setScreen("barbers");
          }}
        />
      )}

      {screen === "barbers" && service && (
        <>
          <ScreenHeader title={content.barbers.title} onBack={goBackScreen} />
          <p className="mb-1 text-base font-medium">{service.name}</p>
          <p className="mb-5 text-sm text-muted">
            {formatDuration(service.durationMin)} · {formatPrice(service.price)}
          </p>
          <div className="flex flex-col gap-5">
            {availableBarbers.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setError("");
                  setBarberId(item.id);
                  setTime("");
                  setScreen("schedule");
                }}
                className="relative isolate aspect-[3/4] w-full overflow-hidden rounded-xl text-left shadow-card touch-manipulation"
              >
                <img
                  src={item.photo}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute inset-0 size-full select-none object-cover object-top"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg/90 via-bg/40 to-transparent px-4 pb-4 pt-24">
                  <span className="block font-display text-3xl font-medium leading-none text-fg">
                    {item.name}
                  </span>
                  <span className="mt-1.5 block text-sm text-fg/80">
                    {item.role} · {item.experience}
                  </span>
                  <span className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-lg bg-accent text-sm font-medium tracking-wide text-accent-fg">
                    {content.barbers.choose}
                  </span>
                </span>
              </button>
            ))}
            {availableBarbers.length === 0 && (
              <p className="text-sm text-muted">{content.barbers.empty}</p>
            )}
          </div>
        </>
      )}

      {screen === "schedule" && service && barber && (
        <ScheduleScreen
          serviceName={service.name}
          barberName={barber.name}
          date={date}
          time={time}
          taken={taken}
          onBack={goBackScreen}
          onDate={setDate}
          onTime={setTime}
          onNext={() => {
            if (!time) {
              setError(content.errors.time);
              return;
            }
            setError("");
            setScreen("contacts");
          }}
          error={error}
        />
      )}

      {screen === "contacts" && service && barber && (
        <>
          <ScreenHeader title={content.contacts.title} onBack={goBackScreen} />
          <div className="mb-6 rounded-xl bg-surface p-4 shadow-card">
            <p className="text-xs uppercase tracking-widest text-muted">
              {content.contacts.summary}
            </p>
            <p className="mt-2 font-medium">{service.name}</p>
            <p className="mt-1 text-sm text-muted">
              {barber.name} · {formatDateTime(date, time)}
            </p>
            <p className="mt-2 font-medium tabular-nums">
              {formatPrice(service.price)}
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <Field label={content.contacts.name}>
              <TextInput
                value={clientName}
                onChange={(event) => setClientName(event.target.value)}
                autoComplete="name"
                maxLength={80}
                placeholder={content.contacts.namePlaceholder}
              />
            </Field>
            <Field label={content.contacts.phone}>
              <TextInput
                value={phone}
                onChange={(event) =>
                  setPhone(formatPhoneInput(event.target.value))
                }
                inputMode="tel"
                autoComplete="tel"
                maxLength={PHONE_DISPLAY_MAX}
                placeholder={content.contacts.phonePlaceholder}
              />
            </Field>
            <Field
              label={content.contacts.comment}
              hint={content.contacts.commentHint}
            >
              <TextArea
                value={comment}
                onChange={(event) =>
                  setComment(event.target.value.slice(0, COMMENT_MAX))
                }
                maxLength={COMMENT_MAX}
                placeholder={content.contacts.commentPlaceholder}
              />
            </Field>
          </div>
          {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
          <Button
            className="mt-8"
            disabled={submitting}
            onClick={() => void submit()}
          >
            {submitting
              ? content.contacts.submitting
              : content.contacts.submit}
          </Button>
        </>
      )}

      {screen === "success" && created && (
        <SuccessScreen booking={created} onHome={resetFlow} />
      )}
    </AppShell>
  );
}

function HomeScreen({
  isAdmin,
  onOpenService,
}: {
  isAdmin: boolean;
  onOpenService: (id: ServiceId) => void;
}) {
  return (
    <>
      <div className="mb-6 flex items-start justify-between gap-3 forge-enter">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted">
            {content.home.kicker}
          </p>
          <h1 className="mt-2 font-display text-5xl font-semibold leading-none tracking-widest">
            {content.home.title}
          </h1>
        </div>
        {isAdmin ? (
          <Link
            to="/forge/admin"
            className="mt-1 text-sm font-medium text-muted underline-offset-4 hover:text-fg hover:underline"
          >
            {content.home.adminLink}
          </Link>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-xl shadow-card forge-enter forge-enter-2">
        <img
          src={STUDIO_IMAGE}
          alt={content.home.heroAlt}
          className="h-44 w-full object-cover"
        />
      </div>

      <p className="mt-5 text-base leading-relaxed text-muted forge-enter forge-enter-3">
        {content.home.intro}
      </p>

      <div className="relative z-10 mt-6 flex flex-col gap-4">
        {SERVICES.map((service, index) => (
          <button
            key={service.id}
            type="button"
            aria-label={service.name}
            onClick={() => onOpenService(service.id)}
            className={cn(
              "relative isolate h-36 w-full cursor-pointer overflow-hidden rounded-xl bg-surface text-left shadow-card",
              "touch-manipulation transition-[transform,box-shadow] duration-150 ease-out active:scale-[0.98]",
              "forge-enter",
              index === 0 && "forge-enter-3",
              index === 1 && "forge-enter-4",
              index >= 2 && "forge-enter-5",
            )}
          >
            <img
              src={service.image}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 size-full select-none object-cover"
            />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/55 to-transparent px-4 pb-3 pt-12">
              <span className="block font-display text-2xl font-medium leading-none">
                {service.name}
              </span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

function ScheduleScreen({
  serviceName,
  barberName,
  date,
  time,
  taken,
  error,
  onBack,
  onDate,
  onTime,
  onNext,
}: {
  serviceName: string;
  barberName: string;
  date: string;
  time: string;
  taken: string[];
  error: string;
  onBack: () => void;
  onDate: (value: string) => void;
  onTime: (value: string) => void;
  onNext: () => void;
}) {
  const busy = useMemo(() => new Set(taken), [taken]);

  return (
    <>
      <ScreenHeader title={content.schedule.title} onBack={onBack} />
      <p className="mb-5 text-sm text-muted">
        {serviceName} · {barberName}
      </p>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2">
        {DAYS.map((iso) => {
          const selected = iso === date;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => {
                onDate(iso);
                onTime("");
              }}
              className={cn(
                "flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-lg text-sm transition-colors duration-150",
                selected
                  ? "bg-accent text-accent-fg"
                  : "bg-surface text-fg shadow-card",
              )}
            >
              <span className="text-xs uppercase text-current opacity-70">
                {weekdayShort(iso)}
              </span>
              <span className="text-base font-medium">{dayNumber(iso)}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {TIME_SLOTS.map((slot) => {
          const disabled = busy.has(slot) || isSlotPast(date, slot);
          const selected = time === slot;
          return (
            <button
              key={slot}
              type="button"
              disabled={disabled}
              onClick={() => onTime(slot)}
              className={cn(
                "flex h-12 items-center justify-center rounded-lg text-sm font-medium transition-colors duration-150",
                selected && "bg-accent text-accent-fg",
                !selected && !disabled && "bg-surface text-fg shadow-card",
                disabled && "bg-surface-2 text-faint",
              )}
            >
              {slot}
            </button>
          );
        })}
      </div>
      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      <Button className="mt-8" disabled={!time} onClick={onNext}>
        {content.schedule.next}
      </Button>
    </>
  );
}

function SuccessScreen({
  booking,
  onHome,
}: {
  booking: BookingDto;
  onHome: () => void;
}) {
  return (
    <>
      <p className="text-xs font-medium uppercase tracking-widest text-muted">
        {content.brand.kind}
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">
        {content.success.title}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted">
        {content.success.body}
      </p>
      <div className="mt-8 rounded-xl bg-surface p-4 shadow-card">
        <p className="font-medium">{booking.serviceName}</p>
        <p className="mt-1 text-sm text-muted">
          {booking.barberName} · {formatDateTime(booking.date, booking.time)}
        </p>
        <p className="mt-2 font-medium tabular-nums">
          {formatPrice(booking.price)}
        </p>
      </div>
      <Button className="mt-8" onClick={onHome}>
        {content.success.home}
      </Button>
    </>
  );
}
