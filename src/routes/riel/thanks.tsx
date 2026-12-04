import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Shell } from "@/demos/riel/components/shell";
import { copy, stays } from "@/demos/riel/lib/content";
import { isStayKind } from "@/demos/riel/lib/types";

const searchSchema = z.object({
  stay: z.string().optional(),
});

export const Route = createFileRoute("/riel/thanks")({
  validateSearch: searchSchema,
  component: ThanksPage,
});

function ThanksPage() {
  const { stay } = Route.useSearch();
  const label = stay && isStayKind(stay) ? stays[stay].label : null;

  return (
    <Shell>
      <section className="flex min-h-[70dvh] flex-col justify-center pt-6">
        <span className="gold-rule mb-6 block" />
        <p className="font-display text-6xl font-medium leading-none tracking-tight text-sand">
          {copy.brandDot}
        </p>
        <h1 className="mt-8 font-display text-4xl font-medium leading-tight text-sand">
          {copy.thanksTitle}
        </h1>
        <p className="mt-4 max-w-sm text-base leading-relaxed text-sand-2">
          {copy.thanksBody}
          {label ? ` Задача: ${label.toLowerCase()}.` : ""}
        </p>
        <div className="mt-10 grid gap-3">
          <Link
            to="/riel"
            className="inline-flex h-11 items-center justify-center bg-sand text-sm font-medium text-graphite"
          >
            {copy.thanksHome}
          </Link>
        </div>
      </section>
    </Shell>
  );
}
