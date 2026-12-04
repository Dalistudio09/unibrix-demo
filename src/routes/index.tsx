import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import { DEMO_FILTERS, DEMOS, type DemoSlug, type DemoType } from "@/demos/config";

function DemoLink({ slug, children }: { slug: DemoSlug; children: ReactNode }) {
  if (slug === "lumi") return <Link to="/lumi">{children}</Link>;
  if (slug === "forge") return <Link to="/forge">{children}</Link>;
  if (slug === "dent") return <Link to="/dent">{children}</Link>;
  if (slug === "bloom") return <Link to="/bloom">{children}</Link>;
  if (slug === "aroma") return <Link to="/aroma">{children}</Link>;
  if (slug === "relax") return <Link to="/relax">{children}</Link>;
  if (slug === "saffron") return <Link to="/saffron">{children}</Link>;
  return <Link to="/riel">{children}</Link>;
}

export const Route = createFileRoute("/")({
  component: Showcase,
});

function Showcase() {
  const [filter, setFilter] = useState<"all" | DemoType>("all");
  const cards = useMemo(
    () => DEMOS.filter((demo) => filter === "all" || demo.type === filter),
    [filter],
  );

  return (
    <main className="mx-auto min-h-dvh w-full max-w-lg px-4 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Unibrix</p>
        <h1 className="mt-3 font-display text-[2rem] font-medium leading-[1.05] text-ink">
          Попробуйте готовые решения для бизнеса
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Восемь мини-приложений. Откройте любое и посмотрите, как оно работает.
        </p>
      </header>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {DEMO_FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={
                active
                  ? "shrink-0 rounded-full bg-primary px-3 py-2 text-sm font-semibold text-primary-fg"
                  : "shrink-0 rounded-full bg-surface px-3 py-2 text-sm font-medium text-ink ring-1 ring-line"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <ul className="grid gap-3">
        {cards.map((demo) => (
          <li key={demo.slug}>
            <DemoLink slug={demo.slug}>
              <span className="block rounded-2xl bg-surface p-4 ring-1 ring-line">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-2xl text-ink">{demo.name}</p>
                  <p className="mt-1 text-sm text-muted">{demo.niche}</p>
                </div>
                <span className="rounded-full bg-[#12304d] px-2.5 py-1 text-xs font-semibold text-primary">
                  {demo.label}
                </span>
              </div>
              <p className="mt-3 text-sm text-fg">{demo.tagline}</p>
              </span>
            </DemoLink>
          </li>
        ))}
      </ul>
    </main>
  );
}
