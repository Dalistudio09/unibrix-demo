import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { content } from "@/demos/forge/lib/content";

export function ScreenHeader({
  title,
  onBack,
  action,
}: {
  title: string;
  onBack?: () => void;
  action?: ReactNode;
}) {
  return (
    <header className="mb-6 flex items-center gap-3">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface text-fg shadow-card transition-transform duration-150 ease-out active:scale-[0.96]"
          aria-label={content.nav.back}
        >
          <ArrowLeft className="size-5" />
        </button>
      ) : null}
      <h1 className="min-w-0 flex-1 font-display text-2xl font-medium leading-snug tracking-tight">
        {title}
      </h1>
      {action}
    </header>
  );
}
