import Link from "next/link";
import { Button } from "@/components/ui/button";
import { __ } from "@/lib/i18n";

interface PublicNewsPagerProps {
  locale: string;
  current_page: number;
  last_page: number;
}

export async function PublicNewsPager({ locale, current_page, last_page }: PublicNewsPagerProps) {
  if (last_page <= 1) return null;
  const href = (page: number) => `/${locale}/noticias?page=${page}`;

  return (
    <nav className="mt-12 flex justify-between gap-4">
      {current_page > 1 ? (
        <Button asChild variant="outline" className="h-11"><Link href={href(current_page - 1)}>{await __("news.public.newer", {}, locale)}</Link></Button>
      ) : <span />}
      {current_page < last_page && (
        <Button asChild variant="outline" className="h-11"><Link href={href(current_page + 1)}>{await __("news.public.older", {}, locale)}</Link></Button>
      )}
    </nav>
  );
}
