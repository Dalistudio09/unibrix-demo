import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 min-h-11 px-5 text-sm font-medium tracking-tight transition-[background-color,color,transform] duration-150 ease-out active:not-disabled:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
  {
    variants: {
      variant: {
        primary: "bg-sand text-graphite hover:bg-sand-2",
        secondary: "bg-graphite-2 text-sand ring-1 ring-line hover:bg-graphite",
        ghost: "bg-transparent text-sand hover:text-gold",
        gold: "bg-gold text-graphite hover:bg-sand",
      },
      shape: {
        default: "rounded-xs",
        pill: "rounded-xs",
      },
      block: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      shape: "default",
      block: false,
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({
  className,
  variant,
  shape,
  block,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, shape, block }), className)}
      {...props}
    />
  );
}
