import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-muted">{label}</span>
      {children}
      {hint ? (
        <span className="mt-2 block text-xs text-faint">{hint}</span>
      ) : null}
    </label>
  );
}

const controlClass =
  "h-12 w-full rounded-lg bg-surface px-4 text-base text-fg shadow-card outline-none transition-[box-shadow] duration-150 placeholder:text-faint focus:shadow-[0_0_0_2px_var(--color-accent)]";

export function TextInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlClass, className)} {...props} />;
}

export function TextArea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        controlClass,
        "h-24 resize-none py-3 leading-normal",
        className,
      )}
      {...props}
    />
  );
}
