import { createFileRoute } from "@tanstack/react-router";
import { LeadForm } from "@/components/showcase/lead-form";
import { ShowcaseShell } from "@/components/showcase/shell";

type LeadSearch = { niche?: string };

export const Route = createFileRoute("/lead")({
  validateSearch: (search: Record<string, unknown>): LeadSearch => ({
    niche: typeof search.niche === "string" ? search.niche : undefined,
  }),
  component: LeadPage,
});

function LeadPage() {
  const { niche } = Route.useSearch();
  return (
    <ShowcaseShell>
      <LeadForm nicheId={niche} />
    </ShowcaseShell>
  );
}
