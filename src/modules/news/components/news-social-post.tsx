"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/toast";
import { Maximize2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { NewsResource } from "@/modules/news/types";
import { stripHtml } from "../utils/news-helpers";
import { NewsPostHeader } from "./news-post-header";
import { NewsSocialActions } from "./news-social-actions";

interface NewsSocialPostProps {
  item: NewsResource;
  onEdit: () => void;
  onDelete: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  onArchive: () => void;
  isActing: boolean;
  onOpenImage: (url: string, title: string) => void;
}

export function NewsSocialPost(props: NewsSocialPostProps) {
  const { item, onEdit, onDelete, onPublish, onUnpublish, onArchive, isActing, onOpenImage } = props;
  const { t } = useTranslation();
  const attrs = item.attributes;
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(() => Math.floor(Math.random() * 12) + 1);
  const [saved, setSaved] = useState(false);
  const [expandedText, setExpandedText] = useState(false);

  const contentPreview = stripHtml(attrs.content);
  const imageUrl = attrs.file?.data?.attributes?.url;

  const toggleLike = () => {
    setLiked((prev) => {
      setLikesCount((c) => (prev ? c - 1 : c + 1));
      return !prev;
    });
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success(t("news.social.share_success"), { position: "top-right" });
    }
  };

  return (
    <Card className="group overflow-hidden border border-border/80 shadow-2xs hover:border-primary/20 transition-all duration-200">
      <NewsPostHeader
        category={attrs.category}
        status={attrs.status}
        statusLabel={attrs.status_label}
        publishedAt={attrs.published_at}
        createdAt={attrs.created_at}
        onEdit={onEdit}
        onDelete={onDelete}
        onPublish={onPublish}
        onUnpublish={onUnpublish}
        onArchive={onArchive}
        isActing={isActing}
      />
      <CardContent className="p-4 pt-1 flex flex-col gap-2">
        <h3 className="font-bold text-sm text-foreground leading-snug tracking-tight">{attrs.title}</h3>
        <div className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
          {expandedText || contentPreview.length <= 180 ? contentPreview : (
            <>
              {contentPreview.slice(0, 180)}...
              <button type="button" onClick={() => setExpandedText(true)} className="ml-1 text-primary font-semibold hover:underline">
                {t("news.read_more")}
              </button>
            </>
          )}
        </div>
      </CardContent>
      {imageUrl && (
        <div onClick={() => onOpenImage(imageUrl, attrs.title)} className="relative w-full h-64 sm:h-72 bg-muted/40 overflow-hidden cursor-pointer group/img">
          <Image src={imageUrl} alt={attrs.title} fill className="object-cover transition-transform duration-300 group-hover/img:scale-105" unoptimized />
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
            <div className="bg-background/90 text-foreground px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-md">
              <Maximize2 className="size-3.5 text-primary" />
              <span>{t("news.full_image")}</span>
            </div>
          </div>
        </div>
      )}
      <NewsSocialActions newsId={item.id} liked={liked} likesCount={likesCount} toggleLike={toggleLike} handleShare={handleShare} saved={saved} setSaved={setSaved} />
    </Card>
  );
}
