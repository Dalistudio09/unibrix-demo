import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/showcase/button";
import { type Niche, type NicheId } from "@/content/site";
import { cn } from "@/lib/utils";

function DemoLink({ id, children, className }: { id: NicheId; children: ReactNode; className?: string }) {
  if (id === "lumi") return <Link to="/lumi" className={className}>{children}</Link>;
  if (id === "forge") return <Link to="/forge" className={className}>{children}</Link>;
  if (id === "dent") return <Link to="/dent" className={className}>{children}</Link>;
  if (id === "bloom") return <Link to="/bloom" className={className}>{children}</Link>;
  if (id === "aroma") return <Link to="/aroma" className={className}>{children}</Link>;
  if (id === "relax") return <Link to="/relax" className={className}>{children}</Link>;
  if (id === "saffron") return <Link to="/saffron" className={className}>{children}</Link>;
  return <Link to="/riel" className={className}>{children}</Link>;
}

export function NicheCard({ item }: { item: Niche }) {
  return (
    <article className="rise-in overflow-hidden rounded-2xl border border-line bg-paper-elevated shadow-card">
      <DemoLink id={item.id} className="block">
        <img src={item.photo} alt="" className="aspect-video w-full object-cover" />
        <div className="px-5 pt-4">
          <p className="font-mono text-[13px] font-medium text-brand">{item.kindLabel}</p>
          <h3 className="font-display mt-1 text-2xl font-bold leading-tight tracking-tight">
            {item.title}
          </h3>
          <p className="mt-1 text-base leading-relaxed text-muted">{item.line}</p>
          <span className={cn(buttonVariants(), "pointer-events-none mt-4")}>Открыть демо</span>
        </div>
      </DemoLink>
      <div className="px-5 pb-5 pt-2">
        <Link
          to="/lead"
          search={{ niche: item.id }}
          className="flex min-h-12 items-center justify-center text-sm font-semibold text-brand"
        >
          Обсудить проект
        </Link>
      </div>
    </article>
  );
}

export function NicheList({ items }: { items: Niche[] }) {
  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-line bg-paper-elevated p-5 text-sm text-muted">
        В этом разделе пока нет демо.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4">
      {items.map((item) => (
        <NicheCard key={item.id} item={item} />
      ))}
    </div>
  );
}
