"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { NewsResource } from "@/modules/news/types";
import { formatRelativeTime } from "../utils/news-helpers";
import { Sparkles, Newspaper } from "lucide-react";

interface NewsTrendingSidebarProps {
  newsItems: NewsResource[];
}

export function NewsTrendingSidebar({ newsItems }: NewsTrendingSidebarProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();

  return (
    <Card className="border border-border/80 shadow-2xs p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <h3 className="font-bold text-xs text-foreground uppercase tracking-wider font-mono">
          {t("news.featured.title")}
        </h3>
        <Sparkles className="size-3.5 text-amber-500" />
      </div>

      <div className="flex flex-col gap-3">
        {newsItems.slice(0, 3).map((n) => {
          const imgUrl = n.attributes.file?.data?.attributes?.url;
          const dateStr = n.attributes.published_at || n.attributes.created_at;

          return (
            <div
              key={n.id}
              className="flex gap-2 items-start text-xs border-b border-border/40 pb-2 last:border-0 last:pb-0"
            >
              <div className="size-10 rounded bg-muted shrink-0 overflow-hidden relative">
                {imgUrl ? (
                  <Image src={imgUrl} alt={n.attributes.title} fill className="object-cover" unoptimized />
                ) : (
                  <Newspaper className="size-4 text-muted-foreground m-auto inset-0 absolute" />
                )}
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h4
                  className="font-semibold text-foreground line-clamp-1 hover:underline cursor-pointer"
                  onClick={() => router.push(`/${locale}/news/${n.id}/editar`)}
                >
                  {n.attributes.title}
                </h4>
                <span className="text-[10px] text-muted-foreground font-mono">
                  {formatRelativeTime(dateStr, locale, t)}
                </span>
              </div>
            </div>
          );
        })}

        {newsItems.length === 0 && (
          <p className="text-xs text-muted-foreground">{t("news.featured.empty")}</p>
        )}
      </div>
    </Card>
  );
}

