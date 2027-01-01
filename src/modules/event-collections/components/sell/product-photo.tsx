import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

/** El nombre del producto siempre va al lado, así que la foto es decorativa. */
export function ProductPhoto({ url, className }: { url: string | null; className?: string }) {
  return (
    <div className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground", className)}>
      {url
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={url} alt="" loading="lazy" className="size-full object-cover" />
        : <Package aria-hidden="true" className="size-1/3 max-h-10 stroke-[1.4]" />}
    </div>
  );
}
