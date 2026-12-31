import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex h-11 items-center gap-1 self-start pr-2 font-medium text-muted-foreground hover:text-foreground sm:h-8">
      <ChevronLeft aria-hidden="true" className="size-4.5" />{label}
    </Link>
  );
}
