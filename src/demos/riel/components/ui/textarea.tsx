import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full rounded-xs bg-graphite-2 px-3.5 py-3 text-base text-sand ring-1 ring-line",
        "placeholder:text-muted",
        "transition-[box-shadow] duration-150",
        "focus:outline-none focus:ring-gold",
        "disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
