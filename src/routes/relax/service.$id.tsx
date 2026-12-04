import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/demos/relax/components/app-shell";
import { Button } from "@/demos/relax/components/ui/button";
import { formatDuration, formatKzt, uniqueVariants } from "@/demos/relax/lib/catalog";
import { getService } from "@/demos/relax/lib/studio";
import { useDraft } from "@/demos/relax/store/draft";
import { haptic } from "@/demos/relax/lib/telegram";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/relax/service/$id")({
  loader: ({ params }) => getService({ data: { id: params.id } }),
  component: ServicePage,
});

function ServicePage() {
  const service = Route.useLoaderData();
  const navigate = useNavigate();
  const setDraft = useDraft((s) => s.setDraft);
  const [variantIndex, setVariantIndex] = useState(0);

  if (!service || !service.active) {
    return (
      <AppShell title="Услуга" backTo="/relax/services">
        <p className="text-muted">Эта услуга сейчас недоступна.</p>
      </AppShell>
    );
  }

  const variants = uniqueVariants(service.variants);
  const variant = variants[variantIndex] ?? variants[0];
  const many = variants.length > 1;

  return (
    <AppShell title="Услуга" backTo="/relax/services">
      <h1 className="font-display text-3xl font-medium leading-tight tracking-tight">
        {service.name}
      </h1>

      {many ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {variants.map((v, i) => (
            <button
              key={`${v.durationMin}-${v.price}`}
              type="button"
              onClick={() => {
                haptic("light");
                setVariantIndex(i);
              }}
              className={cn(
                "choice btn-press h-11 rounded-xl px-4 text-sm font-medium choice-wood",
                i === variantIndex && "choice-on",
              )}
            >
              {formatDuration(v.durationMin) ?? "Сеанс"} · {formatKzt(v.price)}
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-lg text-muted">
          {formatDuration(variant.durationMin)
            ? `${formatDuration(variant.durationMin)} · `
            : ""}
          {formatKzt(variant.price)}
        </p>
      )}

      <p className="mt-5 text-base leading-relaxed text-fg/90">{service.description}</p>

      <div className="mt-6 rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
        <p className="text-sm leading-relaxed text-muted">
          Перед записью зададим несколько вопросов о самочувствии. Это нужно, чтобы
          сеанс был безопасным и мастеру не пришлось отменять его уже на месте.
        </p>
      </div>

      <div className="mt-8">
        <Button
          onClick={() => {
            haptic("light");
            setDraft({
              serviceId: service.id,
              serviceName: service.name,
              durationMin: variant.durationMin,
              price: variant.price,
              answers: {},
              intakeComment: "",
              allergyDetail: "",
              admission: null,
            });
            navigate({ to: "/relax/intake/$id", params: { id: service.id } });
          }}
        >
          Записаться
        </Button>
      </div>
    </AppShell>
  );
}
