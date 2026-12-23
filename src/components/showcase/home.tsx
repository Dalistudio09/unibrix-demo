import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Globe,
  Headset,
  Megaphone,
  Play,
  Send,
  ShoppingCart,
  Smartphone,
  Store,
  Timer,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/showcase/button";
import {
  contacts,
  faq,
  formatFrom,
  hero,
  heroFacts,
  heroLines,
  liveDemo,
  priceNotes,
  prices,
  process,
  serviceFrom,
  services,
  site,
  why,
  type Price,
} from "@/content/site";
import { isTelegramMiniApp } from "@/lib/telegram/runtime";
import { cn } from "@/lib/utils";

const heroLineIcons = [Smartphone, Send, Globe, ShoppingCart, Megaphone];
const whyIcons = [Timer, Store, Headset, Play];
const priceGroups: { id: Price["group"]; label: string }[] = [
  { id: "telegram", label: "Telegram" },
  { id: "web", label: "Сайты" },
  { id: "app", label: "Приложения" },
];

export function HomePage() {
  return (
    <div className="space-y-10">
      <section className="hero-bg rise-in -mx-4 space-y-4 px-4 pb-6 pt-1">
        <p className="font-mono text-[13px] font-medium text-brand">{site.domain}</p>
        <h1 className="flex flex-col gap-2.5">
          {heroLines.map((line, index) => {
            const Icon = heroLineIcons[index] ?? Smartphone;
            return (
              <span key={line} className="flex items-start gap-3">
                <span className="hero-mark" aria-hidden>
                  <Icon strokeWidth={1.75} />
                </span>
                <span className="pt-1 font-display text-[1.05rem] font-extrabold leading-tight tracking-tight">
                  {line}
                </span>
              </span>
            );
          })}
        </h1>
        <p className="text-base leading-relaxed text-muted">{hero.subtitle}</p>
        <div className="space-y-2">
          <Button asChild>
            <Link to="/lead">
              {hero.primaryCta}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/demo">{hero.secondaryCta}</Link>
          </Button>
        </div>
        <ul className="flex flex-wrap gap-2">
          {heroFacts.map((fact) => (
            <li
              key={fact}
              className="rounded-full border border-line bg-paper/80 px-3 py-1.5 font-mono text-[13px] text-fg"
            >
              {fact}
            </li>
          ))}
        </ul>
        <div className="hero-grid" aria-hidden />
      </section>

      <section className="space-y-3">
        {services.map((item) => (
          <Link
            key={item.id}
            to="/solutions/$slug"
            params={{ slug: item.slug }}
            className={cn(
              "flex flex-col rounded-2xl border bg-paper-elevated p-5 shadow-card",
              item.id === "telegram" ? "border-[#6B5B00]" : "border-line",
            )}
          >
            <span className="font-display text-2xl font-bold leading-tight">{item.title}</span>
            <span className="mt-3 text-sm leading-relaxed text-muted">{item.line}</span>
            <span className="mt-4 font-mono text-[13px] font-medium text-brand">
              {serviceFrom(item.priceId)}
            </span>
          </Link>
        ))}
      </section>

      <section className="rounded-2xl border border-line bg-paper-elevated p-5">
        <h2 className="font-display text-2xl font-bold tracking-tight">{liveDemo.title}</h2>
        <LiveDemoBody />
        <Button className="mt-4" asChild>
          <Link to="/demo">{hero.secondaryCta}</Link>
        </Button>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold tracking-tight">Как идём к запуску</h2>
        <ol className="relative mt-5 space-y-5">
          <div className="absolute top-5 bottom-5 left-5 w-px bg-[#6B5B00]" aria-hidden />
          {process.map((step, index) => (
            <li key={step.title} className="relative flex gap-4">
              <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-brand bg-paper font-mono text-[13px] font-medium text-brand">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="font-display mb-4 text-2xl font-bold tracking-tight">Цены</h2>
        <div className="space-y-3">
          {priceGroups.map((group) => {
            const items = prices.filter((item) => item.group === group.id);
            return (
              <article key={group.id} className="rounded-2xl border border-line bg-paper-elevated p-5">
                <h3 className="font-display text-xl font-bold">{group.label}</h3>
                <ul className="mt-3">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 border-b border-line py-3 last:border-b-0"
                    >
                      <span className="min-w-0 text-sm leading-snug">{item.title}</span>
                      <span className="shrink-0 font-mono text-[13px] font-medium text-brand">
                        {formatFrom(item.from, item.monthly)}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
          {prices
            .filter((item) => item.group === "care")
            .map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-paper-elevated px-5 py-4"
              >
                <span className="text-sm">{item.title}</span>
                <span className="shrink-0 font-mono text-[13px] font-medium text-brand">
                  {formatFrom(item.from, item.monthly)}
                </span>
              </div>
            ))}
        </div>
        <ul className="mt-4 grid gap-1 text-sm text-muted">
          {priceNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-display mb-4 text-2xl font-bold tracking-tight">Почему мы</h2>
        <ul className="grid gap-3">
          {why.map((item, index) => {
            const Icon = whyIcons[index] ?? Timer;
            return (
              <li key={item.title} className="rounded-2xl border border-line bg-paper-elevated p-5">
                <Icon className="size-6 text-brand" strokeWidth={1.75} aria-hidden />
                <h3 className="mt-4 text-xl font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <FaqBlock />

      <section className="rounded-2xl border border-line bg-paper-elevated p-5">
        <h2 className="font-display text-2xl font-bold tracking-tight">Обсудить проект</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Имя, контакт и бюджет. Ответим и назовём срок после короткого созвона.
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          <li>
            <a className="text-brand" href={contacts.telegram.href} target="_blank" rel="noreferrer">
              {contacts.telegram.label} {contacts.telegram.text}
            </a>
          </li>
          <li>
            <a className="text-brand" href={contacts.phone.href} target="_blank" rel="noreferrer">
              {contacts.phone.label} {contacts.phone.text}
            </a>
          </li>
          <li>
            <a className="text-brand" href={contacts.email.href}>
              {contacts.email.label} {contacts.email.text}
            </a>
          </li>
        </ul>
        <Button className="mt-5" asChild>
          <Link to="/lead">{hero.primaryCta}</Link>
        </Button>
      </section>
    </div>
  );
}

export function LiveDemoBody({ className }: { className?: string }) {
  const [inTelegram, setInTelegram] = useState(true);
  useEffect(() => {
    setInTelegram(isTelegramMiniApp());
  }, []);
  if (inTelegram) return null;
  return <p className={className ?? "mt-2 text-sm leading-relaxed text-muted"}>{liveDemo.body}</p>;
}

function FaqBlock() {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  return (
    <section>
      <h2 className="font-display mb-4 text-2xl font-bold tracking-tight">{faq.title}</h2>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper-elevated">
        {faq.items.map((item, index) => {
          const on = Boolean(open[index]);
          return (
            <div key={item.q} className="px-5 py-4">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 text-left font-medium"
                aria-expanded={on}
                onClick={() => setOpen((prev) => ({ ...prev, [index]: !prev[index] }))}
              >
                <span>{item.q}</span>
                <span className="font-mono text-lg text-brand" aria-hidden>
                  {on ? "−" : "+"}
                </span>
              </button>
              {on ? <p className="pt-3 text-sm leading-relaxed text-muted">{item.a}</p> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
