"use client";

import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { WorshipSongPart } from "../../../types";
import { sectionAbbr } from "../../../utils/song-section-abbr";

interface Props {
  parts: WorshipSongPart[];
  active: number | null;
  onJump: (part: number) => void;
}

/** The song's structure as round badges in playing order; a tap jumps to that part. */
export function SongStructureBar({ parts, active, onJump }: Props) {
  const { t } = useTranslation();
  if (parts.length === 0) return null;

  return (
    <nav
      aria-label={t("worship.songs.detail.structure_nav")}
      className="sticky top-0 z-10 -mx-6 flex flex-wrap gap-2.5 border-b bg-card/95 px-6 py-3 backdrop-blur"
    >
      {parts.map((part, idx) => (
        <button
          key={`${part.name}-${idx}`}
          type="button"
          onClick={() => onJump(idx)}
          aria-current={active === idx ? "true" : undefined}
          aria-label={part.repeat > 1 ? t("worship.songs.detail.part_repeat", { name: part.name, repeat: part.repeat }) : part.name}
          title={part.name}
          className={cn(
            "relative grid size-10 shrink-0 place-items-center rounded-full border-[1.5px] border-border bg-background text-xs font-bold transition-colors hover:border-foreground",
            active === idx && "border-primary bg-primary/10 text-primary hover:border-primary",
          )}
        >
          {sectionAbbr(part.name)}
          {part.repeat > 1 && (
            <span className="absolute -right-2 -top-1.5 rounded-full bg-foreground px-1.5 text-[10px] leading-4 text-background">
              ×{part.repeat}
            </span>
          )}
        </button>
      ))}
    </nav>
  );
}
