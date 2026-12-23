import { Link, useRouterState } from "@tanstack/react-router";
import { Layers, Play, Send } from "lucide-react";
import type { ReactNode } from "react";
import { UnibrixLogo, UnibrixMark } from "@/components/showcase/logo";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

export function ShowcaseShell({ children }: { children: ReactNode }) {
  return (
    <div className="showcase showcase-bg min-h-dvh text-fg">
      <header
        className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md"
        style={{ paddingTop: "max(10px, env(safe-area-inset-top), var(--tg-safe-top, 0px))" }}
      >
        <div className="mx-auto flex w-full max-w-lg items-center justify-between gap-3 px-4">
          <Link to="/" className="flex min-h-12 items-center py-1" aria-label="Unibrix — на главную">
            <UnibrixLogo />
          </Link>
          <a
            href={site.telegram}
            target="_blank"
            rel="noreferrer"
            className="rounded-md px-2 py-2 text-sm font-medium text-brand"
          >
            {site.telegramHandle}
          </a>
        </div>
      </header>
      <main className="mx-auto w-full max-w-lg px-4 pb-28 pt-5">{children}</main>
      <BottomNav />
    </div>
  );
}

const items = [
  { to: "/", label: "Unibrix", icon: "mark" as const, match: (path: string) => path === "/" },
  {
    to: "/solutions",
    label: "Решения",
    icon: Layers,
    match: (path: string) => path.startsWith("/solutions"),
  },
  {
    to: "/demo",
    label: "Демо",
    icon: Play,
    match: (path: string) => path.startsWith("/demo"),
  },
  {
    to: "/lead",
    label: "Заявка",
    icon: Send,
    match: (path: string) => path.startsWith("/lead"),
  },
] as const;

function BottomNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <nav
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-lg -translate-x-1/2 border-t border-line bg-paper-elevated/95 shadow-nav backdrop-blur-md"
      style={{
        paddingBottom: "max(10px, env(safe-area-inset-bottom), var(--tg-safe-bottom, 0px))",
      }}
    >
      <ul className="grid grid-cols-4 px-2 pt-1">
        {items.map((item) => {
          const active = item.match(pathname);
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-xs font-medium",
                  active ? "text-brand" : "text-muted",
                )}
              >
                {item.icon === "mark" ? (
                  <UnibrixMark className={cn("size-6", active ? "opacity-100" : "opacity-75")} />
                ) : (
                  <item.icon
                    className={cn("size-5", active ? "text-brand" : "text-muted")}
                    strokeWidth={active ? 2.4 : 1.8}
                    aria-hidden
                  />
                )}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function ShowcaseStatus({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-paper-elevated p-6 text-center">
      <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
      {text ? <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
