import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { copy } from "@/demos/riel/lib/content";
import { cn } from "@/lib/cn";
import type { StayKind } from "@/demos/riel/lib/types";
import { useTelegramSession } from "./telegram-provider";

type ShellProps = {
  children: ReactNode;
  wide?: boolean;
  flush?: boolean;
  footer?: boolean;
};

export function Shell({
  children,
  wide = false,
  flush = false,
  footer = true,
}: ShellProps) {
  const { session } = useTelegramSession();
  return (
    <div className="min-h-dvh bg-graphite text-sand">
      <div
        className={cn(
          "mx-auto flex min-h-dvh flex-col bg-graphite",
          wide ? "max-w-3xl" : "max-w-xl",
        )}
      >
        <header
          className={cn(
            "sticky top-0 z-20 flex items-center justify-between gap-3 px-5 py-4",
            "pt-[max(1rem,env(safe-area-inset-top))]",
            "bg-graphite/95 text-sand backdrop-blur-sm",
          )}
        >
          <Link
            to="/riel"
            className="font-display text-2xl font-medium leading-none tracking-tight text-sand"
          >
            {copy.brandDot}
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              to="/riel/browse/$stay"
              params={{ stay: "long" }}
              className="inline-flex min-h-11 items-center text-sm font-medium text-sand-2 hover:text-sand"
            >
              {copy.objects}
            </Link>
            {session.isAdmin ? (
              <Link
                to="/riel/admin"
                aria-label={copy.desk}
                className="inline-flex min-h-11 items-center"
              >
                <span className="block size-2 bg-gold" />
              </Link>
            ) : null}
          </nav>
        </header>
        <main className={cn("flex-1 pb-8", flush ? "px-0" : "px-5")}>{children}</main>
        {footer ? (
          <footer className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs leading-relaxed text-muted">
            {copy.legal}
          </footer>
        ) : null}
      </div>
    </div>
  );
}

type PageBackProps =
  | { to: "/riel"; label?: string }
  | { to: "/riel/admin"; label?: string }
  | { to: "/riel/browse/$stay"; label?: string; params: { stay: StayKind } };

export function PageBack(props: PageBackProps) {
  const { to, label } = props;
  if (to === "/riel/browse/$stay") {
    return (
      <Link
        to="/riel/browse/$stay"
        params={props.params}
        className="mb-4 inline-flex min-h-11 items-center text-sm font-medium text-muted hover:text-sand"
      >
        ← {label ?? copy.back}
      </Link>
    );
  }
  return (
    <Link
      to={to}
      className="mb-4 inline-flex min-h-11 items-center text-sm font-medium text-muted hover:text-sand"
    >
      ← {label ?? copy.back}
    </Link>
  );
}
