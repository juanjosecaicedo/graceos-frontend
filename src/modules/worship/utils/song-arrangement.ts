import { WorshipSongPart } from "../types";
import { sameSection, sectionLabel } from "./song-sections";

export interface ArrangedSong {
  content: string;
  /** Repeat count of each labeled section, in the order they appear in `content`. */
  repeats: number[];
}

/**
 * Orders the sections as the song's structure says, like the API does for the app:
 * each part brings its section's text, so a chorus sung twice in the song shows twice.
 * Unlabeled blocks stay at the top; sections the structure leaves out are not shown.
 * Without a structure, or when no part matches a section, the content is kept as written.
 */
export function arrangeSong(content: string, structure: WorshipSongPart[]): ArrangedSong {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((text) => text.replace(/^\n+|\n+$/g, ""))
    .filter((text) => text.trim() !== "")
    .map((text) => ({ label: sectionLabel(text.split("\n")[0]), text }));

  const ordered: string[] = [];
  const repeats: number[] = [];
  structure.forEach((part) => {
    const block = blocks.find((b) => b.label !== null && sameSection(b.label, part.name));
    if (block) {
      ordered.push(block.text);
      repeats.push(part.repeat);
    }
  });

  if (ordered.length === 0) {
    return { content, repeats: blocks.filter((b) => b.label !== null).map(() => 1) };
  }
  const unlabeled = blocks.filter((b) => b.label === null).map((b) => b.text);
  return { content: [...unlabeled, ...ordered].join("\n\n"), repeats };
}
