import Image from "next/image";
import Link from "next/link";
import { PublicNewsResource } from "../../types/public";
import { stripHtml } from "../../utils/news-helpers";
import { PublicNewsMeta } from "./public-news-meta";

export function PublicNewsCard({ item, locale }: { item: PublicNewsResource; locale: string }) {
  const news = item.attributes;

  return (
    <Link
      href={`/${locale}/noticias/${item.id}`}
      className="group flex min-w-0 flex-col gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      {news.image_url && (
        <span className="relative block aspect-video overflow-hidden rounded-xl bg-muted">
          <Image src={news.image_url} alt="" fill className="object-cover" unoptimized />
        </span>
      )}
      <PublicNewsMeta news={news} locale={locale} />
      <h2 className="text-xl leading-snug font-semibold tracking-tight group-hover:underline">{news.title}</h2>
      <p className="line-clamp-3 text-muted-foreground">{stripHtml(news.content)}</p>
    </Link>
  );
}
