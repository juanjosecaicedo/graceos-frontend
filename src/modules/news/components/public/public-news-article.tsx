import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { __ } from "@/lib/i18n";
import { PublicNewsAttributes } from "../../types/public";
import { countLabelKey } from "../../utils/engagement-labels";
import { safeContent } from "../../utils/safe-content";
import { PublicNewsMeta } from "./public-news-meta";

const CONTENT_CLASSES =
  "text-lg leading-relaxed [&_a]:text-primary [&_a]:underline [&_blockquote]:text-muted-foreground [&_blockquote]:italic [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_li]:mt-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p+p]:mt-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6 break-words";

export async function PublicNewsArticle({ news, locale }: { news: PublicNewsAttributes; locale: string }) {
  const count = async (what: "likes" | "comments", total: number) =>
    __(countLabelKey(what, total), { count: total }, locale);
  const share_text = encodeURIComponent([news.title, news.public_url].filter(Boolean).join("\n"));

  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">{news.title}</h1>
      <div className="mt-3"><PublicNewsMeta news={news} locale={locale} /></div>
      {news.image_url && (
        // The size of the poster is unknown, so it keeps its own proportions.
        <Image
          src={news.image_url}
          alt=""
          width={1344}
          height={756}
          priority
          unoptimized
          className="mt-6 h-auto max-h-[80vh] w-full rounded-xl bg-muted object-contain"
        />
      )}
      <div className={`mt-6 ${CONTENT_CLASSES}`} dangerouslySetInnerHTML={{ __html: safeContent(news.content) }} />
      <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <div className="text-sm text-muted-foreground">
          <p>{await count("likes", news.likes_count)} · {await count("comments", news.comments_count)}</p>
          <p>{await __("news.public.comment_in_app", {}, locale)}</p>
        </div>
        <Button asChild className="h-11">
          <a href={`https://wa.me/?text=${share_text}`} target="_blank" rel="noopener noreferrer">
            <MessageCircle data-icon="inline-start" />
            {await __("news.public.share", {}, locale)}
          </a>
        </Button>
      </footer>
    </article>
  );
}
