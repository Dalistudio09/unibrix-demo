import { Link, useRouter } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useTelegram } from "./telegram-provider";
import { getWebApp, haptic } from "@/demos/relax/lib/telegram";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-7", className)}
      aria-hidden="true"
    >
      <ellipse cx="16" cy="22.5" rx="8" ry="3.2" fill="currentColor" opacity="0.9" />
      <ellipse cx="16" cy="16.8" rx="6.2" ry="2.6" fill="currentColor" opacity="0.75" />
      <ellipse cx="16" cy="11.6" rx="4.4" ry="2.1" fill="currentColor" />
    </svg>
  );
}

export function AppShell({
  children,
  title,
  backTo,
  right,
}: {
  children: ReactNode;
  title?: string;
  backTo?: string;
  right?: ReactNode;
}) {
  const router = useRouter();
  const { isAdmin, isTelegram, previewRole, setPreviewRole, ready } = useTelegram();

  useEffect(() => {
    const bb = getWebApp()?.BackButton;
    if (!bb) return;
    if (!backTo) {
      const toShowcase = () => {
        void router.navigate({ to: "/" });
      };
      bb.show();
      bb.onClick(toShowcase);
      return () => {
        bb.offClick(toShowcase);
        bb.hide();
      };
    }
    const handler = () => router.history.push(backTo);
    bb.show();
    bb.onClick(handler);
    return () => {
      bb.offClick(handler);
      bb.hide();
    };
  }, [backTo, router]);

  return (
    <div className="app-shell mx-auto flex min-h-dvh w-full max-w-md flex-col px-5">
      <header className="mb-6 flex items-center gap-3">
        {backTo ? (
          <button
            type="button"
            aria-label="Назад"
            onClick={() => {
              haptic("light");
              router.history.push(backTo);
            }}
            className="btn-press flex size-11 items-center justify-center rounded-lg bg-surface text-fg shadow-[var(--shadow-card)]"
          >
            <ChevronLeft className="size-5" strokeWidth={1.75} />
          </button>
        ) : (
          <span className="text-sage">
            <LogoMark />
          </span>
        )}
        <div className="min-w-0 flex-1">
          {title ? (
            <p className="truncate font-display text-lg font-medium tracking-tight">
              {title}
            </p>
          ) : (
            <p className="font-display text-lg font-medium tracking-tight">Relax</p>
          )}
        </div>
        {right}
        {ready && isAdmin ? (
          <Link
            to="/relax/admin"
            onClick={() => haptic("light")}
            className="shrink-0 text-sm font-medium text-sage"
          >
            Админка
          </Link>
        ) : null}
      </header>

      <div className="flex-1">{children}</div>

      {ready && !isTelegram ? (
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-subtle">
          <span>Превью</span>
          <button
            type="button"
            className={cn(
              "rounded-full px-2.5 py-1",
              previewRole === "client" ? "bg-surface-2 text-fg" : "text-muted",
            )}
            onClick={() => setPreviewRole("client")}
          >
            клиент
          </button>
          <button
            type="button"
            className={cn(
              "rounded-full px-2.5 py-1",
              previewRole === "admin" ? "bg-surface-2 text-fg" : "text-muted",
            )}
            onClick={() => setPreviewRole("admin")}
          >
            админ
          </button>
        </div>
      ) : null}
    </div>
  );
}
