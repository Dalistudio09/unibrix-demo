import { createFileRoute } from "@tanstack/react-router";
import { LiveDemoBody } from "@/components/showcase/home";
import { NicheList } from "@/components/showcase/niche-card";
import { ShowcaseShell } from "@/components/showcase/shell";
import { categories, liveDemo, nichesByCategory } from "@/content/site";

export const Route = createFileRoute("/demo")({
  component: DemoPage,
});

function DemoPage() {
  return (
    <ShowcaseShell>
      <div className="space-y-8">
        <header className="rise-in">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight">
            {liveDemo.title}
          </h1>
          <LiveDemoBody className="mt-2 text-base leading-relaxed text-muted" />
        </header>
        {categories.map((category) => (
          <section key={category.id} className="space-y-3">
            <h2 className="font-display text-xl font-bold tracking-tight">{category.title}</h2>
            <NicheList items={nichesByCategory(category.id)} />
          </section>
        ))}
      </div>
    </ShowcaseShell>
  );
}
