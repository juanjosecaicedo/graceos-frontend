import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { PublicNewsCard } from "@/modules/news/components/public/public-news-card";
import { PublicNewsPager } from "@/modules/news/components/public/public-news-pager";
import { PublicNewsShell } from "@/modules/news/components/public/public-news-shell";
import { listPublicNews } from "@/modules/news/server/public-news";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
};

// Es una página para leer y compartir: espera los datos en vez de mostrar un esqueleto.
export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const title = await __("news.public.title", {}, locale);
  const description = await __("news.public.description", {}, locale);

  return { title, description, openGraph: { title, description, type: "website" } };
}

export default async function PublicNewsPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const page = Math.max(1, Number.parseInt((await searchParams).page ?? "1", 10) || 1);
  const { data, meta } = await listPublicNews({ page, per_page: 12 });

  return (
    <PublicNewsShell locale={locale}>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{await __("news.public.title", {}, locale)}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{await __("news.public.description", {}, locale)}</p>
      {data.length === 0 && <p className="mt-10 text-muted-foreground">{await __("news.public.empty", {}, locale)}</p>}
      <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2">
        {data.map((item) => <PublicNewsCard key={item.id} item={item} locale={locale} />)}
      </div>
      <PublicNewsPager locale={locale} current_page={meta.current_page} last_page={meta.last_page} />
    </PublicNewsShell>
  );
}
