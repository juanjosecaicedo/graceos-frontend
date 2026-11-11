"use client";

import { BookOpen, Play } from "lucide-react";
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
  backgroundType: "solid" | "gradient";
  backgroundColor: string;
  gradientEndColor?: string | null;
  textColor: string;
  font: string;
  alignment: "left" | "center" | "right";
}

export function DailyVerseCardPreview({
  verseText,
  reference,
  bibleVersion,
  memberName,
  churchName,
  backgroundType,
  backgroundColor,
  gradientEndColor,
  textColor,
  font,
  alignment,
}: Props) {
  const { t } = useTranslation();
  const bgStyle = getThemeBackgroundStyle({
    backgroundType,
    backgroundColor,
    gradientEndColor,
    textColor,
  });

  return (
    <div
      style={bgStyle}
      className={cn(
        "rounded-2xl p-5 shadow-md flex flex-col gap-3 transition-all border border-black/10",
        getThemeAlignClass(alignment),
        getThemeFontClass(font),
      )}
    >
      <div className="flex items-center justify-between w-full text-xs opacity-85">
        <span className="inline-flex items-center gap-1.5 font-medium uppercase tracking-wider">
          <BookOpen className="size-3.5" />
          {t("daily_verse.preview.card_badge")}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-medium">
          <Play className="size-3 fill-current" />
          {t("daily_verse.preview.watch_story")}
        </span>
      </div>

      <p className="text-base leading-relaxed font-medium line-clamp-4">
        {verseText || t("daily_verse.preview.empty_verse")}
      </p>

      <div className="flex flex-wrap items-center justify-between w-full gap-2 pt-1 text-xs opacity-90">
        <span className="font-semibold">
          {reference || t("daily_verse.preview.empty_reference")}
          {bibleVersion ? ` (${bibleVersion})` : ""}
        </span>
        {(memberName || churchName) && (
          <span className="opacity-80">
            {[memberName, churchName].filter(Boolean).join(" · ")}
          </span>
        )}
      </div>
    </div>
  );
}

