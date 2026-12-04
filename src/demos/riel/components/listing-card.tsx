import { Link } from "@tanstack/react-router";
import { copy, propertyTypes, rooms, stays } from "@/demos/riel/lib/content";
import type { Listing } from "@/demos/riel/lib/listings";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      to="/riel/listing/$id"
      params={{ id: listing.id }}
      className="group block overflow-hidden bg-graphite-2 ring-1 ring-line transition-transform duration-150 ease-out active:scale-[0.99]"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={listing.image}
          alt=""
          className="listing-photo h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <span className="absolute left-0 top-0 bg-graphite/90 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-sand">
          {stays[listing.stay].label}
        </span>
      </div>
      <div className="grid gap-1 p-3.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
          {listing.district} · {propertyTypes[listing.type]}
          {listing.type !== "office" ? ` · ${rooms[listing.rooms]}` : ""}
        </p>
        <h3 className="font-display text-xl font-medium leading-snug text-sand">
          {listing.title}
        </h3>
        <p className="text-sm tabular-nums text-sand-2">{listing.priceNote}</p>
      </div>
    </Link>
  );
}

export function ListingCtas({ listing }: { listing: Listing }) {
  return (
    <div className="grid gap-2">
      <Link
        to="/riel/request"
        search={{
          stay: listing.stay,
          type: listing.type,
          listing: listing.id,
          mode: "want",
        }}
        className="inline-flex h-11 w-full items-center justify-center bg-sand text-sm font-medium text-graphite transition-transform duration-150 active:scale-[0.98]"
      >
        {copy.wantThis}
      </Link>
      <Link
        to="/riel/request"
        search={{
          stay: listing.stay,
          type: listing.type,
          listing: undefined,
          mode: "match",
        }}
        className="inline-flex h-11 w-full items-center justify-center text-sm font-medium text-sand-2 ring-1 ring-line transition-transform duration-150 active:scale-[0.98]"
      >
        {copy.matchMe}
      </Link>
    </div>
  );
}
