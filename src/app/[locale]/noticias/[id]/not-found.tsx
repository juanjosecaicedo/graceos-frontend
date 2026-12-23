import Link from "next/link";
import { Button } from "@/components/ui/button";
import { __ } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { PublicNewsShell } from "@/modules/news/components/public/public-news-shell";

export default async function PublicNewsNotFound() {
  const locale = await getLocale();

  return (
    <PublicNewsShell locale={locale}>
      <div className="mx-auto max-w-xl py-16 text-center">
        <h1 className="text-3xl font-bold tracking-tight">{await __("news.public.not_found_title", {}, locale)}</h1>
        <p className="mt-3 text-muted-foreground">{await __("news.public.not_found_description", {}, locale)}</p>
        <Button asChild className="mt-6 h-11">
          <Link href={`/${locale}/noticias`}>{await __("news.public.all", {}, locale)}</Link>
        </Button>
      </div>
    </PublicNewsShell>
  );
}
