"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslation } from "@/context/i18n-context";
import { NewsResource } from "@/modules/news/types";
import { stripHtml } from "../utils/news-helpers";

interface NewsPostBodyProps {
  item: NewsResource;
  onOpenImage: (url: string, title: string) => void;
}

const PREVIEW_LENGTH = 240;

export function NewsPostBody({ item, onOpenImage }: NewsPostBodyProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const attrs = item.attributes;
  const text = stripHtml(attrs.content);
  const image_url = attrs.file?.data?.attributes?.url;
  const isCut = !expanded && text.length > PREVIEW_LENGTH;

  return (
    <>
      <div className="flex flex-col gap-1.5 px-4 pt-3 pb-4">
        <h2 className="text-xl leading-snug font-semibold tracking-tight">{attrs.title}</h2>
        <p className="max-w-[65ch] text-[15px] leading-relaxed">
          {isCut ? `${text.slice(0, PREVIEW_LENGTH).trimEnd()}… ` : text}
          {isCut && (
            <button type="button" onClick={() => setExpanded(true)} className="font-medium text-primary hover:underline">
              {t("news.read_more")}
            </button>
          )}
        </p>
      </div>
      {image_url && (
        <button
          type="button"
          aria-label={t("news.full_image")}
          onClick={() => onOpenImage(image_url, attrs.title)}
          className="relative aspect-video w-full overflow-hidden bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <Image src={image_url} alt={attrs.title} fill className="object-cover" unoptimized />
        </button>
      )}
    </>
  );
}
