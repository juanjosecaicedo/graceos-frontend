"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { Heart, MessageSquare, Share2, Bookmark, Edit } from "lucide-react";

interface NewsSocialActionsProps {
  newsId: string;
  liked: boolean;
  likesCount: number;
  toggleLike: () => void;
  handleShare: () => void;
  saved: boolean;
  setSaved: (saved: boolean) => void;
}

export function NewsSocialActions({
  newsId,
  liked,
  likesCount,
  toggleLike,
  handleShare,
  saved,
  setSaved,
}: NewsSocialActionsProps) {
  const { t, locale } = useTranslation();

  return (
    <div className="p-2 px-3 border-t border-border/60 flex items-center justify-between bg-muted/20">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleLike}
          className={`gap-1.5 text-xs font-medium ${
            liked
              ? "text-rose-500 hover:text-rose-600 bg-rose-500/10"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Heart className={`size-4 ${liked ? "fill-rose-500 text-rose-500" : ""}`} />
          <span>{likesCount}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <MessageSquare className="size-4" />
          <span>{t("news.social.comment")}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleShare}
          className="gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <Share2 className="size-4" />
          <span className="hidden sm:inline">{t("news.social.share")}</span>
        </Button>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setSaved(!saved)}
          className={
            saved
              ? "text-primary bg-primary/10"
              : "text-muted-foreground hover:text-foreground"
          }
        >
          <Bookmark className={`size-4 ${saved ? "fill-primary" : ""}`} />
        </Button>

        <Button asChild variant="outline" size="xs" className="gap-1 text-xs">
          <Link href={`/${locale}/news/${newsId}/editar`}>
            <Edit className="size-3.5" />
            <span>{t("news.actions.edit")}</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}

