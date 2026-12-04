import { cn } from "@/lib/cn";
import { hapticSelect } from "@/demos/riel/lib/telegram";

type Option = { id: string; label: string };

type ChoiceGroupProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly Option[];
  columns?: 1 | 2 | 3 | 4;
};

export function ChoiceGroup({
  label,
  value,
  onChange,
  options,
  columns = 3,
}: ChoiceGroupProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-medium text-sand-2">{label}</legend>
      <div
        className={cn(
          "grid gap-2",
          columns === 1 && "flex flex-col",
          columns === 2 && "grid-cols-2",
          columns === 3 && "grid-cols-3",
          columns === 4 && "grid-cols-4",
        )}
      >
        {options.map((option) => {
          const active = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                hapticSelect();
                onChange(option.id);
              }}
              className={cn(
                "min-h-11 rounded-xs px-2 text-sm font-medium transition-[background-color,color] duration-150 ease-out active:scale-[0.98]",
                active
                  ? "bg-sand text-graphite"
                  : "bg-graphite-2 text-sand ring-1 ring-line hover:text-gold",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
