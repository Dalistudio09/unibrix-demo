import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { ListingCard } from "@/demos/riel/components/listing-card";
import { PageBack, Shell } from "@/demos/riel/components/shell";
import { Input } from "@/demos/riel/components/ui/input";
import { Label } from "@/demos/riel/components/ui/label";
import { cn } from "@/lib/cn";
import { copy, propertyTypes, rooms, stays } from "@/demos/riel/lib/content";
import { filterListings } from "@/demos/riel/lib/listings";
import { hapticSelect } from "@/demos/riel/lib/telegram";
import {
  isStayKind,
  PROPERTY_TYPES,
  ROOM_OPTIONS,
  type PropertyType,
  type Rooms,
} from "@/demos/riel/lib/types";

const searchSchema = z.object({
  type: z.enum(PROPERTY_TYPES).optional(),
});

export const Route = createFileRoute("/riel/browse/$stay")({
  validateSearch: searchSchema,
  beforeLoad: ({ params }) => {
    if (!isStayKind(params.stay)) throw redirect({ to: "/riel" });
  },
  component: BrowsePage,
});

function BrowsePage() {
  const { stay } = Route.useParams();
  const search = Route.useSearch();
  const kind = isStayKind(stay) ? stay : "long";
  const [type, setType] = useState<PropertyType | "all">(search.type ?? "all");
  const [room, setRoom] = useState<Rooms | "all">("all");
  const [district, setDistrict] = useState("");
  const [budget, setBudget] = useState("");
  const [checkIn, setCheckIn] = useState("");

  const items = useMemo(() => {
    const rows = filterListings({ stay: kind, type, rooms: room });
    if (!district.trim()) return rows;
    const q = district.trim().toLowerCase();
    return rows.filter((item) => item.district.toLowerCase().includes(q));
  }, [kind, type, room, district]);

  return (
    <Shell>
      <PageBack to="/riel" />
      <header className="mb-5">
        <span className="gold-rule mb-3 block" />
        <h1 className="font-display text-4xl font-medium leading-none text-sand">
          {stays[kind].label}
        </h1>
        <p className="mt-2 text-sm text-muted">{stays[kind].lead}</p>
      </header>

      <div className="mb-4 flex gap-2">
        {(["long", "daily"] as const).map((id) => (
          <Link
            key={id}
            to="/riel/browse/$stay"
            params={{ stay: id }}
            search={{ type: type === "all" ? undefined : type }}
            className={cn(
              "inline-flex min-h-11 flex-1 items-center justify-center text-sm font-medium",
              kind === id
                ? "bg-sand text-graphite"
                : "bg-graphite-2 text-sand ring-1 ring-line",
            )}
          >
            {stays[id].label}
          </Link>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {(["all", ...PROPERTY_TYPES] as const).map((id) => {
          const active = type === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                hapticSelect();
                setType(id);
                if (id === "office") setRoom("all");
              }}
              className={cn(
                "min-h-11 px-3 text-sm font-medium",
                active
                  ? "bg-sand text-graphite"
                  : "bg-graphite-2 text-sand ring-1 ring-line",
              )}
            >
              {id === "all" ? copy.all : propertyTypes[id]}
            </button>
          );
        })}
      </div>

      {type !== "office" ? (
        <div className="mb-4 flex flex-wrap gap-2">
          {(["all", ...ROOM_OPTIONS] as const).map((id) => {
            const active = room === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  hapticSelect();
                  setRoom(id);
                }}
                className={cn(
                  "min-h-11 px-3 text-sm font-medium",
                  active
                    ? "bg-sand text-graphite"
                    : "bg-graphite-2 text-sand ring-1 ring-line",
                )}
              >
                {id === "all" ? copy.rooms : rooms[id]}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="mb-6 grid gap-3">
        <div className="grid gap-2">
          <Label htmlFor="district">{copy.district}</Label>
          <Input
            id="district"
            value={district}
            placeholder={copy.districtPlaceholder}
            onChange={(event) => setDistrict(event.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-2">
            <Label htmlFor="budget">{copy.budget}</Label>
            <Input
              id="budget"
              inputMode="decimal"
              placeholder={copy.budgetCustom}
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="checkIn">{copy.checkIn}</Label>
            <Input
              id="checkIn"
              type="date"
              value={checkIn}
              onChange={(event) => setCheckIn(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
      {items.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          В этой подборке нет таких объектов. Оставьте заявку — агент подберёт.
        </p>
      ) : null}
      <p className="mt-5 text-center text-xs text-muted">{copy.catalogNote}</p>

      <Link
        to="/riel/request"
        search={{
          stay: kind,
          type: type === "all" ? undefined : type,
          listing: undefined,
          mode: "match",
          district: district || undefined,
          budget: budget || undefined,
          checkIn: checkIn || undefined,
        }}
        className="mt-6 inline-flex h-11 w-full items-center justify-center bg-sand text-sm font-medium text-graphite"
      >
        {copy.matchMe}
      </Link>
    </Shell>
  );
}
