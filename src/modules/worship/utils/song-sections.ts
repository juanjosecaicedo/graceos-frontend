import { WorshipSongPart } from "../types";

export interface EditorSection {
  name: string;
  body: string;
  note: string;
}

const CHORD = /^[A-G][#b]?(?:maj|min|m|dim|aug|sus|add|°|ø|\+|-|#|b|\d|\(|\))*(?:\/[A-G][#b]?)?$/;
const DIRECTIVE = /^\{(?:c|comment|ci|soc|sov|sob|start_of_chorus|start_of_verse|start_of_bridge)\s*:\s*(.+)\}$/i;

/** The section name a line announces ("[Coro]" or "{c: Coro}"), or null. */
export function sectionLabel(line: string): string | null {
  const trimmed = line.trim();
  const bracket = trimmed.match(/^\[([^[\]]+)\]$/);
  if (bracket && !CHORD.test(bracket[1].trim())) return bracket[1].trim();
  const directive = trimmed.match(DIRECTIVE);
  return directive ? directive[1].trim() : null;
}

/** Splits ChordPro text into the blocks the editor shows, one per section. */
export function parseSections(content: string, notes: Record<string, string | null> = {}): EditorSection[] {
  return content
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.replace(/^\n+|\n+$/g, ""))
    .filter((block) => block.trim() !== "")
    .map((block) => {
      const [first, ...rest] = block.split("\n");
      const name = sectionLabel(first);
      return {
        name: name ?? "",
        body: name ? rest.join("\n") : block,
        note: name ? noteFor(notes, name) : "",
      };
    });
}

/** Joins the sections back into ChordPro. Blank lines inside a section would split it, so they go. */
export function serializeSections(sections: EditorSection[]): string {
  return sections
    .map((s) => {
      const body = s.body.replace(/\n\s*\n/g, "\n").trim();
      return s.name.trim() ? `[${s.name.trim()}]\n${body}`.trim() : body;
    })
    .filter(Boolean)
    .join("\n\n");
}

export function sectionNotes(sections: EditorSection[]): Record<string, string> {
  return Object.fromEntries(
    sections.filter((s) => s.name.trim() && s.note.trim()).map((s) => [s.name.trim(), s.note.trim()]),
  );
}

export function sameSection(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

export function noteFor(notes: Record<string, string | null>, name: string): string {
  const match = Object.entries(notes).find(([key]) => sameSection(key, name));
  return match?.[1] ?? "";
}

export function partLabel(part: WorshipSongPart) {
  return part.repeat > 1 ? `${part.name} ×${part.repeat}` : part.name;
}

/** Positions of sections whose name (ignoring case and spaces) is used more than once. */
export function duplicateSectionIndexes(names: string[]): number[] {
  const keys = names.map((name) => name.trim().toLowerCase());
  return keys.flatMap((key, index) => (key && keys.indexOf(key) !== keys.lastIndexOf(key) ? [index] : []));
}
