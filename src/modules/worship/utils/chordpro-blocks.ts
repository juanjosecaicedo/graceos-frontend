import { ParsedChordLine, parseChordPro } from "./chordpro";

/** Lines of a song grouped by section; [name] is null for lines before the first label. */
export interface ChordProBlock {
  name: string | null;
  lines: ParsedChordLine[];
}

/**
 * Splits a ChordPro song into the blocks the chart draws as cards. Blank lines
 * inside a section are dropped (a card already sets it apart); unlabeled lines
 * at the top form a block of their own.
 */
export function chordProBlocks(content: string): ChordProBlock[] {
  const blocks: ChordProBlock[] = [];
  for (const line of parseChordPro(content)) {
    if (line.type === "section") {
      blocks.push({ name: line.section ?? "", lines: [] });
    } else if (line.type !== "empty") {
      if (blocks.length === 0) blocks.push({ name: null, lines: [] });
      blocks[blocks.length - 1].lines.push(line);
    }
  }
  return blocks;
}
