import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, LayoutGrid } from "lucide-react";
import { AppShell } from "@/demos/relax/components/app-shell";
import { ServiceTile } from "@/demos/relax/components/service-tile";
import { buttonVariants } from "@/demos/relax/components/ui/button";
import { listPublicServices } from "@/demos/relax/lib/studio";
import { haptic } from "@/demos/relax/lib/telegram";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/relax/")({
  loader: () => listPublicServices(),
  component: Home,
});

function Home() {
  const services = Route.useLoaderData();
  const popular = services.filter((s) => s.popular);

  return (
    <AppShell>
      <section className="enter-1">
        <p className="text-sm font-medium tracking-widest text-sage">
          MASSAGE STUDIO
        </p>
        <h1 className="mt-2 font-display text-5xl font-medium leading-none tracking-tight text-fg">
          Relax
        </h1>
      </section>

      <div className="enter-2 mt-6 overflow-hidden rounded-2xl shadow-[var(--shadow-card)]">
        <img
          src="/demos/relax/hero.jpg"
          alt="Тёплые камни, лён и масло в тихой студии"
          className="aspect-video w-full object-cover outline outline-1 -outline-offset-1 outline-fg/10"
        />
      </div>

      <section className="enter-3 mt-8">
        <h2 className="font-display text-2xl font-medium tracking-tight">Популярное</h2>
        <div className="mt-4 flex flex-col gap-3">
          {popular.map((service) => (
            <ServiceTile key={service.id} service={service} />
          ))}
        </div>
      </section>

      <div className="enter-4 mt-6 flex flex-col gap-3">
        <Link
          to="/relax/services"
          onClick={() => haptic("light")}
          className={cn(buttonVariants())}
        >
          <LayoutGrid className="size-4" strokeWidth={1.75} />
          Все услуги
        </Link>
        <Link
          to="/relax/bookings"
          onClick={() => haptic("light")}
          className={cn(buttonVariants({ variant: "secondary" }))}
        >
          <CalendarDays className="size-4" strokeWidth={1.75} />
          Мои записи
        </Link>
      </div>
    </AppShell>
  );
}
