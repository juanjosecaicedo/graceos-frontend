"use client";

import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { GridCell, WordSearchPlacement } from "../../types";
import { cellKey, hiddenCellKeys, placementCells } from "./grid-cells";

interface Props {
  rows: string[];
  placements?: Record<string, WordSearchPlacement>;
  hiddenCells?: GridCell[];
  className?: string;
}

/** The grid as members will see it, with the words' cells and the hidden message marked. */
export function GridPreview({ rows, placements = {}, hiddenCells = [], className }: Props) {
  const { t } = useTranslation();
  const used = placementCells(placements);
  const hidden = hiddenCellKeys(hiddenCells);
  const size = rows.length;

  return (
    <div
      role="img"
      aria-label={t("word_search.preview.aria", { size })}
      className={cn("grid gap-0.5", className)}
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
    >
      {rows.flatMap((row, r) =>
        Array.from(row).map((letter, c) => {
          const key = cellKey(r, c);
          return (
            <span
              key={key}
              className={cn(
                "flex aspect-square items-center justify-center rounded-sm text-xs font-semibold sm:text-sm",
                used.has(key) && "bg-muted text-foreground",
                !used.has(key) && hidden.has(key) && "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100",
                !used.has(key) && !hidden.has(key) && "text-muted-foreground/60",
              )}
            >
              {letter}
            </span>
          );
        }),
      )}
    </div>
  );
}
