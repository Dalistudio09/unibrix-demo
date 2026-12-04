import { cn } from "@/lib/utils";

export function ProductImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      className={cn(
        "size-full object-cover outline outline-1 -outline-offset-1 outline-fg/10",
        className,
      )}
    />
  );
}
