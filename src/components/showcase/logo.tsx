import { cn } from "@/lib/utils";

export function UnibrixMark({ className }: { className?: string }) {
  return (
    <img
      src="/brand/mark.png"
      alt=""
      draggable={false}
      className={cn("size-8 shrink-0 object-contain", className)}
    />
  );
}

export function UnibrixWordmark({ className }: { className?: string }) {
  return (
    <img
      src="/brand/wordmark.png"
      alt="unibrix"
      draggable={false}
      className={cn("h-6 w-auto", className)}
    />
  );
}

export function UnibrixLogo({
  className,
  markClassName,
  wordmark = true,
}: {
  className?: string;
  markClassName?: string;
  wordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <UnibrixMark className={cn("size-8", markClassName)} />
      {wordmark ? <UnibrixWordmark /> : <span className="sr-only">Unibrix</span>}
    </span>
  );
}
