import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { LeadForm } from "@/demos/riel/components/lead-form";
import { PageBack, Shell } from "@/demos/riel/components/shell";
import { listingById } from "@/demos/riel/lib/listings";
import { isStayKind, PROPERTY_TYPES, type StayKind } from "@/demos/riel/lib/types";

const searchSchema = z.object({
  stay: z.enum(["long", "daily"]).optional(),
  type: z.enum(PROPERTY_TYPES).optional(),
  listing: z.string().optional(),
  mode: z.enum(["want", "match"]).optional(),
  district: z.string().optional(),
  budget: z.string().optional(),
  checkIn: z.string().optional(),
});

export const Route = createFileRoute("/riel/request")({
  validateSearch: searchSchema,
  component: RequestPage,
});

function RequestPage() {
  const search = Route.useSearch();
  const listing = search.listing ? listingById(search.listing) : undefined;
  const stay: StayKind =
    listing?.stay ?? (search.stay && isStayKind(search.stay) ? search.stay : "long");

  return (
    <Shell footer={false}>
      <PageBack to="/riel/browse/$stay" params={{ stay }} />
      <LeadForm
        stay={stay}
        type={listing?.type ?? search.type}
        listing={listing}
        mode={search.mode ?? (listing ? "want" : "match")}
        defaults={{
          district: search.district,
          budget: search.budget,
          checkIn: search.checkIn,
        }}
      />
    </Shell>
  );
}
