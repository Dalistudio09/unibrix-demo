import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-accent text-accent-fg hover:bg-fg disabled:bg-surface-2 disabled:text-faint",
  secondary:
    "bg-surface text-fg shadow-card hover:shadow-[var(--shadow-card-hover)] disabled:text-faint",
  ghost: "bg-transparent text-muted hover:text-fg",
} as const;

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-12 w-full items-center justify-center rounded-xl px-5 text-sm font-medium tracking-wide",
        "transition-[transform,background-color,box-shadow,color] duration-150 ease-out",
        "active:scale-[0.98] disabled:pointer-events-none disabled:active:scale-100",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
