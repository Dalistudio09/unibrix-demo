import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xs bg-graphite-2 px-3.5 text-base text-sand ring-1 ring-line",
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
