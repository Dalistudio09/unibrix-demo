import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[transform,opacity,background-color] duration-(--motion-quick) ease-(--ease-smooth-out) disabled:pointer-events-none disabled:opacity-40 active:scale-(--motion-scale-press) select-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-fg",
        rose: "bg-rose text-rose-fg",
        secondary: "bg-surface text-fg shadow-(--shadow-border)",
        outline: "bg-transparent text-fg shadow-(--shadow-border)",
        ghost: "bg-transparent text-fg",
        banner: "bg-banner-fg text-banner",
      },
      size: {
        default: "h-11 min-h-11 rounded-xl px-5 text-sm",
        lg: "h-12 min-h-12 rounded-2xl px-6 text-base",
        sm: "h-9 min-h-9 rounded-lg px-3 text-sm",
        icon: "size-11 min-h-11 rounded-xl",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
