import { createFileRoute, Link } from "@tanstack/react-router";
import { Briefcase, Building2, Home } from "lucide-react";
import { Shell } from "@/demos/riel/components/shell";
import { copy, propertyTypes, stays } from "@/demos/riel/lib/content";
import type { PropertyType, StayKind } from "@/demos/riel/lib/types";

export const Route = createFileRoute("/riel/")({ component: HomePage });

const stayCards: Array<{ id: StayKind; image: string }> = [
  { id: "long", image: "/demos/riel/listings/stay-long.jpg" },
  { id: "daily", image: "/demos/riel/listings/stay-daily.jpg" },
];

const typeIcons: Array<{
  id: PropertyType;
  icon: typeof Home;
}> = [
  { id: "apartment", icon: Building2 },
  { id: "house", icon: Home },
  { id: "office", icon: Briefcase },
];

function HomePage() {
  return (
    <Shell flush>
      <section className="relative">
        <div className="relative aspect-[4/5] max-h-[70dvh] overflow-hidden">
          <img
            src="/demos/riel/listings/demos/riel/hero.jpg"
            alt=""
            className="listing-photo h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-graphite via-graphite/40 to-graphite/20" />
          <div className="absolute inset-x-0 bottom-0 px-5 pb-6">
            <span className="gold-rule mb-4 block" />
            <h1 className="font-display text-6xl font-medium leading-[0.9] tracking-tight text-sand">
              {copy.brandDot}
            </h1>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-sand-2">
              {copy.homeLine}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-px bg-line px-0">
        {stayCards.map((card) => (
          <Link
            key={card.id}
            to="/riel/browse/$stay"
            params={{ stay: card.id }}
            className="group relative block aspect-[3/4] overflow-hidden bg-graphite-2"
          >
            <img
              src={card.image}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-graphite/90 via-graphite/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="font-display text-3xl font-medium leading-none text-sand">
                {stays[card.id].label}
              </p>
              <p className="mt-1.5 text-xs tracking-wide text-sand-2">
                {stays[card.id].lead}
              </p>
            </div>
          </Link>
        ))}
      </section>

      <nav className="grid grid-cols-3 divide-x divide-line border-t border-line">
        {typeIcons.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              to="/riel/browse/$stay"
              params={{ stay: "long" }}
              search={{ type: item.id }}
              className="flex min-h-24 flex-col items-center justify-center gap-2 px-2 py-5 text-sand hover:text-gold"
            >
              <Icon className="size-5" strokeWidth={1.4} />
              <span className="text-xs font-medium tracking-wide">
                {propertyTypes[item.id]}
              </span>
            </Link>
          );
        })}
      </nav>
    </Shell>
  );
}
