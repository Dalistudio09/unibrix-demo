import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-xl bg-surface px-4 text-base text-fg shadow-(--shadow-border) outline-none placeholder:text-subtle",
        "focus-visible:shadow-(--shadow-border-hover)",
        className,
      )}
      {...props}
    />
  );
}
