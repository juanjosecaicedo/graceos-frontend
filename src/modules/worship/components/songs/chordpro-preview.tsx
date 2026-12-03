"use client";

import { useMemo } from "react";
import { ParsedChordLine } from "../../utils/chordpro";
import { chordProBlocks } from "../../utils/chordpro-blocks";
import { noteFor } from "../../utils/song-sections";
import { ChordProLine } from "./chordpro-line";
import { SongSectionCard } from "./song-section-card";

interface Props {
  content: string;
  emptyText: string;
  /** Notes by section name, shown inside the section's card. */
  notes?: Record<string, string | null>;
  /** Repeat count of each section in order of appearance, shown as "×2" in its label. */
  repeats?: number[];
  /** The section being read (song detail), drawn as active. */
  activePart?: number | null;
}

function Lines({ lines }: { lines: ParsedChordLine[] }) {
  return lines.map((line, idx) => <ChordProLine key={idx} segments={line.segments ?? []} inline={line.inline} />);
}

/** A ChordPro song with each section in its own card, the name on the card's border. */
export function ChordProPreview({ content, emptyText, notes = {}, repeats = [], activePart = null }: Props) {
  // Each labeled block's place among the sections, to read its repeat and match the structure bar.
  const blocks = useMemo(() => {
    let part = 0;
    return chordProBlocks(content).map((block) => ({ ...block, part: block.name === null ? -1 : part++ }));
  }, [content]);

  if (!content.trim()) {
    return <p className="py-6 text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <div className="space-y-8 pt-4 font-mono text-sm leading-relaxed">
      {blocks.map((block, idx) => {
        if (block.name === null) {
          return <div key={idx} className="space-y-3"><Lines lines={block.lines} /></div>;
        }
        return (
          <SongSectionCard
            key={idx}
            name={block.name}
            repeat={repeats[block.part] ?? 1}
            note={noteFor(notes, block.name) || undefined}
            active={activePart === block.part}
            partIndex={block.part}
          >
            <Lines lines={block.lines} />
          </SongSectionCard>
        );
      })}
    </div>
  );
}
