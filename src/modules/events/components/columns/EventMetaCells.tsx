"use client";

import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ImageOff } from "lucide-react";
import { EventAttributes } from "@/modules/events/types";

export function EventImageCell({ url, title }: { url?: string; title: string }) {
  if (!url) {
    return (
      <div className="size-11 rounded-lg bg-muted/50 text-muted-foreground/60 border border-border flex items-center justify-center shrink-0">
        <ImageOff className="size-4" />
      </div>
    );
  }

  return (
    <div className="relative size-11 overflow-hidden rounded-lg border border-border shrink-0 shadow-2xs">
      <Image
        src={url}
        alt={title}
        fill
        className="object-cover"
        unoptimized
        onError={(e) => {
          (e.target as HTMLImageElement).src = "/placeholder.svg";
        }}
      />
    </div>
  );
}

export function EventTitleCell({
  attr,
  t,
}: {
  attr: EventAttributes;
  t: (key: string) => string;
}) {
  return (
    <div className="flex flex-col gap-1 max-w-[240px] w-full min-w-0">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="font-semibold text-xs text-foreground leading-snug line-clamp-2 cursor-help break-words">
              {attr.title}
            </span>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-xs font-semibold text-xs">
            {attr.title}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <div className="flex flex-wrap items-center gap-1">
        {attr.is_public ? (
          <Badge variant="outline" className="text-[10px] py-0 px-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 font-mono shrink-0">
            {t("events.visibility.public") || "Público"}
          </Badge>
        ) : (
          <Badge variant="outline" className="text-[10px] py-0 px-1.5 text-muted-foreground font-mono shrink-0">
            {t("events.visibility.private") || "Privado"}
          </Badge>
        )}

        {attr.target_audience && attr.target_audience !== "general" && (
          <Badge variant="secondary" className="text-[10px] py-0 px-1.5 capitalize font-mono shrink-0">
            {t(`events.target_audience.${attr.target_audience}`) || attr.target_audience}
          </Badge>
        )}
      </div>
    </div>
  );
}
