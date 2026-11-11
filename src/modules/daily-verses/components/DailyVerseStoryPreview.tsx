"use client";

import { useState } from "react";
import { Film, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import {
  getThemeAlignClass,
  getThemeBackgroundStyle,
  getThemeFontClass,
} from "../utils/contrast";

interface Props {
  verseText: string;
  reference: string;
  bibleVersion?: string;
  memberName?: string | null;
  churchName?: string | null;
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  backgroundType: "solid" | "gradient";
  backgroundColor: string;
  gradientEndColor?: string | null;
  textColor: string;
  font: string;
  alignment: "left" | "center" | "right";
}

export function DailyVerseStoryPreview({
  verseText,
  reference,
  bibleVersion,
  memberName,
  churchName,
  videoUrl,
  thumbnailUrl,
  backgroundType,
  backgroundColor,
  gradientEndColor,
  textColor,
  font,
  alignment,
}: Props) {
  const { t } = useTranslation();
  const [storyIndex, setStoryIndex] = useState<1 | 2>(1);

  const bgStyle = getThemeBackgroundStyle({
    backgroundType,
    backgroundColor,
    gradientEndColor,
    textColor,
  });

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant={storyIndex === 1 ? "default" : "outline"}
          onClick={() => setStoryIndex(1)}
        >
          <Sparkles className="size-3.5 mr-1.5" />
          {t("daily_verse.preview.story_1")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={storyIndex === 2 ? "default" : "outline"}
          onClick={() => setStoryIndex(2)}
        >
          <Film className="size-3.5 mr-1.5" />
          {t("daily_verse.preview.story_2")}
        </Button>
      </div>

      <div className="relative w-64 aspect-9/16 rounded-3xl overflow-hidden shadow-xl border-4 border-zinc-900 bg-black">
        <div className="absolute top-3 left-3 right-3 z-10 flex gap-1.5">
          <div className={cn("h-1 flex-1 rounded-full", storyIndex >= 1 ? "bg-white" : "bg-white/40")} />
          <div className={cn("h-1 flex-1 rounded-full", storyIndex === 2 ? "bg-white" : "bg-white/40")} />
        </div>

        {storyIndex === 1 ? (
          <div
            style={bgStyle}
            className={cn(
              "w-full h-full p-6 pt-12 flex flex-col justify-center gap-4",
              getThemeAlignClass(alignment),
              getThemeFontClass(font),
            )}
          >
            <p className="text-lg leading-relaxed font-medium">
              {verseText || t("daily_verse.preview.empty_verse")}
            </p>
            <div className="text-xs opacity-90 space-y-1">
              <p className="font-semibold">
                {reference || t("daily_verse.preview.empty_reference")}
                {bibleVersion ? ` (${bibleVersion})` : ""}
              </p>
              {(memberName || churchName) && (
                <p className="opacity-80">
                  {[memberName, churchName].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-white">
            {videoUrl ? (
              <video
                src={videoUrl}
                poster={thumbnailUrl ?? undefined}
                controls
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-6 text-center text-xs text-zinc-400 space-y-2">
                <Film className="size-8 mx-auto opacity-60" />
                <p>{t("daily_verse.preview.no_video")}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

