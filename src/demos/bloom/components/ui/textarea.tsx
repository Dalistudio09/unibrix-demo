import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "flex min-h-24 w-full rounded-xl bg-surface px-4 py-3 text-base text-fg shadow-(--shadow-border) outline-none placeholder:text-subtle",
        "focus-visible:shadow-(--shadow-border-hover)",
        className,
      )}
      {...props}
    />
  );
}
