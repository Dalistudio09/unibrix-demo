import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/showcase/button";
import { NicheList } from "@/components/showcase/niche-card";
import { ShowcaseShell } from "@/components/showcase/shell";
import { getCategory, nichesByCategory } from "@/content/site";

export const Route = createFileRoute("/solutions/$slug")({
  component: SolutionPage,
});

function SolutionPage() {
  const { slug } = Route.useParams();
  const category = getCategory(slug);

  return (
    <ShowcaseShell>
      {!category ? (
        <div className="py-16 text-center">
          <h1 className="font-display text-2xl font-semibold">Раздел не найден</h1>
          <Button className="mt-6" asChild>
            <Link to="/solutions">Все решения</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <header className="rise-in">
            <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight">
              {category.title}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-muted">{category.pitch}</p>
          </header>
          <NicheList items={nichesByCategory(category.id)} />
        </div>
      )}
    </ShowcaseShell>
  );
}
