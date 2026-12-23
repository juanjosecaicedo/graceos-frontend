import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { __ } from "@/lib/i18n";
import { PublicNewsArticle } from "@/modules/news/components/public/public-news-article";
import { PublicNewsCard } from "@/modules/news/components/public/public-news-card";
import { PublicNewsShell } from "@/modules/news/components/public/public-news-shell";
import { getPublicNews, listPublicNews } from "@/modules/news/server/public-news";
import { stripHtml } from "@/modules/news/utils/news-helpers";

type PageProps = { params: Promise<{ locale: string; id: string }> };

// Es una página para leer y compartir: espera los datos en vez de mostrar un esqueleto.
export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, id } = await params;
  const news = await getPublicNews(id);
  if (!news) return { title: await __("news.public.not_found_title", {}, locale), robots: { index: false } };

  const { title, content, image_url, public_url, published_at } = news.attributes;
  const description = stripHtml(content).slice(0, 160);
  const images = image_url ? [image_url] : undefined;

  return {
    title,
    description,
    alternates: public_url ? { canonical: public_url } : undefined,
    openGraph: { type: "article", title, description, images, url: public_url ?? undefined, publishedTime: published_at },
    twitter: { card: image_url ? "summary_large_image" : "summary", title, description, images },
  };
}

export default async function PublicNewsDetailPage({ params }: PageProps) {
  const { locale, id } = await params;
  const news = await getPublicNews(id);
  if (!news) notFound();
  const { data: more } = await listPublicNews({ per_page: 2, except: news.id });

  return (
    <PublicNewsShell locale={locale}>
      <PublicNewsArticle news={news.attributes} locale={locale} />
      {more.length > 0 && (
        <section className="mt-16 border-t pt-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">{await __("news.public.more", {}, locale)}</h2>
            <Link href={`/${locale}/noticias`} className="font-medium text-primary hover:underline">
              {await __("news.public.all", {}, locale)}
            </Link>
          </div>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            {more.map((item) => <PublicNewsCard key={item.id} item={item} locale={locale} />)}
          </div>
        </section>
      )}
    </PublicNewsShell>
  );
}
