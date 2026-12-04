import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QtyStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  className,
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex h-11 items-center rounded-xl bg-surface shadow-(--shadow-border)",
        className,
      )}
    >
      <button
        type="button"
        className="flex size-11 items-center justify-center text-fg disabled:text-subtle"
        disabled={value <= min}
        aria-label="Меньше"
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus className="size-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-medium tabular-nums">
        {value}
      </span>
      <button
        type="button"
        className="flex size-11 items-center justify-center text-fg disabled:text-subtle"
        disabled={value >= max}
        aria-label="Больше"
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
