import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, CalendarCheck, ClipboardList, ShoppingBag } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/shell";
import { categories, type CategoryId } from "@/content/site";

const icons: Record<CategoryId, typeof CalendarCheck> = {
  zapis: CalendarCheck,
  shop: ShoppingBag,
  anketa: ClipboardList,
  rent: Building2,
};

export const Route = createFileRoute("/solutions/")({
  component: SolutionsPage,
});

function SolutionsPage() {
  return (
    <ShowcaseShell>
      <div className="space-y-6">
        <header className="rise-in">
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight">
            Решения
          </h1>
          <p className="mt-2 text-base leading-relaxed text-muted">
            Четыре формата. Откройте нужный — внутри живые демо по нишам.
          </p>
        </header>
        <div className="grid grid-cols-1 gap-3">
          {categories.map((item) => {
            const Icon = icons[item.id];
            return (
              <Link
                key={item.id}
                to="/solutions/$slug"
                params={{ slug: item.slug }}
                className="flex items-start gap-3.5 rounded-xl bg-surface p-5 shadow-card"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-tint text-primary">
                  <Icon className="size-6" strokeWidth={2} />
                </span>
                <span>
                  <span className="font-display block text-xl font-semibold tracking-tight">
                    {item.title}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{item.pitch}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </ShowcaseShell>
  );
}
