import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/demos/relax/components/app-shell";
import { ServiceTile } from "@/demos/relax/components/service-tile";
import { listPublicServices } from "@/demos/relax/lib/studio";

export const Route = createFileRoute("/relax/services")({
  loader: () => listPublicServices(),
  component: AllServices,
});

function AllServices() {
  const services = Route.useLoaderData();

  return (
    <AppShell title="Все услуги" backTo="/relax">
      <p className="mb-5 text-sm leading-relaxed text-muted">
        Выберите сеанс. Перед записью зададим несколько коротких вопросов о самочувствии.
      </p>
      <div className="flex flex-col gap-3">
        {services.map((service) => (
          <ServiceTile key={service.id} service={service} />
        ))}
      </div>
    </AppShell>
  );
}
