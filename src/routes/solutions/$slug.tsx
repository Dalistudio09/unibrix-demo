import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/showcase/button";
import { NicheList } from "@/components/showcase/niche-card";
import { ShowcaseShell, ShowcaseStatus } from "@/components/showcase/shell";
import {
  formatFrom,
  getCategory,
  getSolutionPage,
  nichesByCategory,
  prices,
} from "@/content/site";

export const Route = createFileRoute("/solutions/$slug")({
  component: SolutionPage,
});

function SolutionPage() {
  const { slug } = Route.useParams();
  const page = getSolutionPage(slug);
  const category = getCategory(slug);

  return (
    <ShowcaseShell>
      {!page ? (
        <ShowcaseStatus
          title="Раздел не найден"
          action={
            <Button asChild>
              <Link to="/solutions">Все решения</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          <header className="rise-in">
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight">{page.h1}</h1>
            <p className="mt-2 text-base leading-relaxed text-muted">{page.intro}</p>
          </header>
          <section className="rounded-2xl border border-line bg-paper-elevated p-5">
            <h2 className="font-display text-lg font-bold">{page.includesTitle}</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {page.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl border border-line bg-paper-elevated p-5">
            <h2 className="font-display text-lg font-bold">Цены</h2>
            <ul className="mt-3">
              {page.priceIds.map((id) => {
                const price = prices.find((item) => item.id === id);
                if (!price) return null;
                return (
                  <li
                    key={price.id}
                    className="flex items-start justify-between gap-3 border-b border-line py-3 last:border-b-0"
                  >
                    <span className="text-sm">{price.title}</span>
                    <span className="shrink-0 font-mono text-[13px] font-medium text-brand">
                      {formatFrom(price.from, price.monthly)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
          {category ? <NicheList items={nichesByCategory(category.id)} /> : null}
          {slug === "telegram" ? (
            <NicheList items={[...nichesByCategory("zapis"), ...nichesByCategory("shop"), ...nichesByCategory("anketa"), ...nichesByCategory("rent")]} />
          ) : null}
          <Button asChild>
            <Link to="/lead">Обсудить проект</Link>
          </Button>
        </div>
      )}
    </ShowcaseShell>
  );
}
