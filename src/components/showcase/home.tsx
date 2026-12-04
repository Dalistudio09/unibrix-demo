import { Link } from "@tanstack/react-router";
import { ArrowRight, Building2, CalendarCheck, ClipboardList, GraduationCap, MessageCircle, Rocket, ShoppingBag } from "lucide-react";
import { Button } from "@/components/showcase/button";
import { categories, site, type CategoryId } from "@/content/site";

const categoryIcons: Record<CategoryId, typeof CalendarCheck> = {
  zapis: CalendarCheck,
  shop: ShoppingBag,
  anketa: ClipboardList,
  rent: Building2,
};

const stepIcons = [ClipboardList, MessageCircle, Rocket, GraduationCap] as const;

export function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rise-in space-y-4">
        <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight">
          {site.hero.title}
        </h1>
        <p className="text-base leading-relaxed text-muted">{site.hero.subtitle}</p>
        <div className="space-y-2">
          <Button asChild>
            <Link to="/demo">
              {site.hero.demoCta}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/lead">{site.hero.leadCta}</Link>
          </Button>
        </div>
      </section>

      <section>
        <h2 className="font-display mb-3 text-xl font-semibold tracking-tight">Решения</h2>
        <div className="grid grid-cols-1 gap-3">
          {categories.map((item) => {
            const Icon = categoryIcons[item.id];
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
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold tracking-tight">{site.howWeWorkTitle}</h2>
        <ol className="mt-4 rounded-xl bg-surface p-5 shadow-card">
          {site.howWeWork.map((item, index) => {
            const Icon = stepIcons[index] ?? ClipboardList;
            const last = index === site.howWeWork.length - 1;
            return (
              <li key={item.step} className="flex gap-3.5">
                <div className="flex w-12 shrink-0 flex-col items-center">
                  <span className="flex size-12 items-center justify-center rounded-lg bg-tint text-primary">
                    <Icon className="size-5" strokeWidth={2} />
                  </span>
                  {last ? null : <span className="my-1 w-px flex-1 bg-line" aria-hidden />}
                </div>
                <div className={last ? "pb-0" : "pb-5"}>
                  <p className="text-xs font-semibold text-primary">Шаг {item.step}</p>
                  <h3 className="font-display mt-0.5 text-lg font-semibold leading-snug tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
