"use client";

import { useMemo } from "react";
import { StickyNote } from "lucide-react";
import { parseChordPro } from "../../utils/chordpro";
import { noteFor } from "../../utils/song-sections";
import { ChordProLine } from "./chordpro-line";

interface Props {
  content: string;
  emptyText: string;
  /** Notes by section name, shown under the section's label. */
  notes?: Record<string, string | null>;
  /** Repeat count of each section in order of appearance, shown as "×2" beside the label. */
  repeats?: number[];
}

export function ChordProPreview({ content, emptyText, notes = {}, repeats = [] }: Props) {
  const lines = useMemo(() => parseChordPro(content), [content]);
  // Position of each section header among the headers, to read its repeat count.
  const order = useMemo(() => {
    let count = 0;
    return lines.map((line) => (line.type === "section" ? count++ : -1));
  }, [lines]);

  if (!content.trim()) {
    return <p className="py-6 text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <div className="space-y-3 font-mono text-sm leading-relaxed">
      {lines.map((line, idx) => {
        if (line.type === "empty") return <div key={idx} className="h-2" />;
        if (line.type === "section") {
          const name = line.section ?? "";
          const note = noteFor(notes, name);
          const repeat = repeats[order[idx]] ?? 1;
          return (
            <div key={idx} className="space-y-1 pt-2 font-sans">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {name}
                {repeat > 1 && <span className="rounded bg-foreground px-1.5 text-[11px] text-background">×{repeat}</span>}
              </p>
              {note && (
                <p className="flex items-center gap-1.5 text-xs italic text-amber-700 dark:text-amber-400">
                  <StickyNote className="size-3.5" aria-hidden />{note}
                </p>
              )}
            </div>
          );
        }
        return <ChordProLine key={idx} segments={line.segments ?? []} inline={line.inline} />;
      })}
    </div>
  );
}
