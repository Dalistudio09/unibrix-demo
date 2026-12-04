import { createFileRoute, notFound } from "@tanstack/react-router";
import { ListingCtas } from "@/demos/riel/components/listing-card";
import { PageBack, Shell } from "@/demos/riel/components/shell";
import { propertyTypes, rooms, stays } from "@/demos/riel/lib/content";
import { listingById } from "@/demos/riel/lib/listings";

export const Route = createFileRoute("/riel/listing/$id")({
  loader: ({ params }) => {
    const listing = listingById(params.id);
    if (!listing) throw notFound();
    return listing;
  },
  component: ListingPage,
});

function ListingPage() {
  const listing = Route.useLoaderData();

  return (
    <Shell>
      <PageBack to="/riel/browse/$stay" params={{ stay: listing.stay }} />
      <article className="grid gap-5 pb-8">
        <div className="overflow-hidden bg-graphite-2">
          <img
            src={listing.image}
            alt=""
            className="listing-photo aspect-[4/3] w-full object-cover"
          />
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            {listing.city} · {listing.district}
          </p>
          <h1 className="mt-1 font-display text-4xl font-medium leading-tight text-sand">
            {listing.title}
          </h1>
          <p className="mt-2 text-lg tabular-nums text-sand">{listing.priceNote}</p>
        </div>
        <ul className="flex flex-wrap gap-2">
          <li className="bg-graphite-2 px-3 py-1.5 text-sm text-sand ring-1 ring-line">
            {stays[listing.stay].label}
          </li>
          <li className="bg-graphite-2 px-3 py-1.5 text-sm text-sand ring-1 ring-line">
            {propertyTypes[listing.type]}
          </li>
          {listing.type !== "office" ? (
            <li className="bg-graphite-2 px-3 py-1.5 text-sm text-sand ring-1 ring-line">
              {rooms[listing.rooms]}
            </li>
          ) : null}
          {listing.facts.map((fact) => (
            <li
              key={fact}
              className="bg-graphite-2 px-3 py-1.5 text-sm text-sand ring-1 ring-line"
            >
              {fact}
            </li>
          ))}
        </ul>
        <p className="text-base leading-relaxed text-sand-2">{listing.blurb}</p>
        <ListingCtas listing={listing} />
      </article>
    </Shell>
  );
}
