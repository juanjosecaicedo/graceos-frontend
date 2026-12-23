"use client";

import UserAvatar from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { NewsResource } from "@/modules/news/types";
import { CATEGORY_COLORS, STATUS_CLASSES, formatRelativeTime } from "../utils/news-helpers";
import { NewsPostMenu } from "./news-post-menu";
import type { NewsPostHandlers } from "./news-social-post";

export function NewsPostHeader({ item, ...handlers }: NewsPostHandlers & { item: NewsResource }) {
  const { t, locale } = useTranslation();
  const attrs = item.attributes;
  const author_name = attrs.author?.name ?? t("news.editorial");

  return (
    <div className="flex items-center gap-3 px-4 pt-4">
      <UserAvatar
        name={author_name}
        avatar={attrs.author?.avatar}
        color={attrs.author?.color}
        className="size-10 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{author_name}</p>
        <p className="text-sm text-muted-foreground">
          {attrs.category && (
            <>
              <span className={`font-medium ${CATEGORY_COLORS[attrs.category]?.text ?? ""}`}>
                {t(`news.categories.${attrs.category}`)}
              </span>
              {" · "}
            </>
          )}
          {formatRelativeTime(attrs.published_at || attrs.created_at, locale, t)}
        </p>
      </div>
      {attrs.status !== "published" && (
        <Badge variant="outline" className={STATUS_CLASSES[attrs.status]}>
          {t(`news.status.${attrs.status}`)}
        </Badge>
      )}
      <NewsPostMenu item={item} {...handlers} />
    </div>
  );
}
