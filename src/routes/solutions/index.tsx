import { createFileRoute, Link } from "@tanstack/react-router";
import { ShowcaseShell } from "@/components/showcase/shell";
import { categories, serviceFrom, services } from "@/content/site";

export const Route = createFileRoute("/solutions/")({
  component: SolutionsPage,
});

function SolutionsPage() {
  return (
    <ShowcaseShell>
      <div className="space-y-6">
        <header className="rise-in">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight">Решения</h1>
          <p className="mt-2 text-base leading-relaxed text-muted">
            Мобильные приложения, Telegram-боты и Mini App, сайты. Алматы, Астана и удалённо.
          </p>
        </header>
        <div className="grid grid-cols-1 gap-3">
          {services.map((item) => (
            <Link
              key={item.id}
              to="/solutions/$slug"
              params={{ slug: item.slug }}
              className="rounded-2xl border border-line bg-paper-elevated p-5 shadow-card"
            >
              <span className="font-display block text-xl font-bold tracking-tight">{item.title}</span>
              <span className="mt-2 block text-sm leading-relaxed text-muted">{item.line}</span>
              <span className="mt-3 block font-mono text-[13px] font-medium text-brand">
                {serviceFrom(item.priceId)}
              </span>
            </Link>
          ))}
        </div>
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold tracking-tight">Сценарии</h2>
          {categories.map((item) => (
            <Link
              key={item.id}
              to="/solutions/$slug"
              params={{ slug: item.slug }}
              className="block rounded-2xl border border-line bg-paper-elevated p-5"
            >
              <span className="font-display block text-lg font-bold">{item.title}</span>
              <span className="mt-1 block text-sm leading-relaxed text-muted">{item.pitch}</span>
            </Link>
          ))}
        </section>
      </div>
    </ShowcaseShell>
  );
}
