import { createFileRoute } from "@tanstack/react-router";
import { NicheList } from "@/components/showcase/niche-card";
import { ShowcaseShell } from "@/components/showcase/shell";
import { categories, nichesByCategory } from "@/content/site";

export const Route = createFileRoute("/demo")({
  component: DemoPage,
});

function DemoPage() {
  return (
    <ShowcaseShell>
      <div className="space-y-8">
        <header className="rise-in">
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight">
            Посмотрите, как это работает
          </h1>
          <p className="mt-2 text-base leading-relaxed text-muted">
            Откройте готовое демо и пройдите путь клиента сами.
          </p>
        </header>
        {categories.map((category) => (
          <section key={category.id} className="space-y-3">
            <h2 className="font-display text-xl font-semibold tracking-tight">{category.title}</h2>
            <NicheList items={nichesByCategory(category.id)} />
          </section>
        ))}
      </div>
    </ShowcaseShell>
  );
}
