export const MAJOR_KEYS = [
  "C", "C#", "Db", "D", "D#", "Eb", "E", "F", "F#", "Gb", "G", "G#", "Ab", "A", "A#", "Bb", "B",
] as const;

export const MINOR_KEYS = MAJOR_KEYS.map((k) => `${k}m`);

export const ALL_WORSHIP_KEYS = [...MAJOR_KEYS, ...MINOR_KEYS];

export function sameModeKeys(defaultKey: string): readonly string[] {
  return defaultKey.endsWith("m") ? MINOR_KEYS : MAJOR_KEYS;
}

export interface ChordSegment {
  chord: string | null;
  lyric: string;
}

export interface ParsedChordLine {
  type: "section" | "empty" | "lyrics";
  section?: string;
  segments?: ChordSegment[];
  /** Chords with no lyrics, e.g. "([E] [G#m] [B2])": read left to right on one row. */
  inline?: boolean;
}

export function parseChordPro(content: string): ParsedChordLine[] {
  return content.split(/\r?\n/).map((raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return { type: "empty" };
    const sectionMatch = trimmed.match(/^\{(?:c|comment|soc|start_of_chorus|sov|start_of_verse):\s*(.+)\}$/i)
      ?? trimmed.match(/^\[([A-Za-zÀ-ÿ0-9\s]+)\]$/)
      ?? (trimmed.endsWith(":") && !trimmed.includes("[") ? [trimmed, trimmed.slice(0, -1)] : null);
    if (sectionMatch && !/^[A-G][#b]?m?(?:maj|min|sus|dim|aug|add|\d)*(\/[A-G][#b]?)?$/.test(sectionMatch[1])) {
      return { type: "section", section: sectionMatch[1].trim() };
    }
    const segments: ChordSegment[] = [];
    const regex = /\[([^\]]+)\]([^\[]*)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(raw)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ chord: null, lyric: raw.slice(lastIndex, match.index) });
      }
      segments.push({ chord: match[1], lyric: match[2] });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < raw.length) {
      segments.push({ chord: null, lyric: raw.slice(lastIndex) });
    }
    const text = segments.map((seg) => seg.lyric).join("");
    const inline = segments.some((seg) => seg.chord) && !/[\p{L}\p{N}]/u.test(text);
    return { type: "lyrics", segments, inline };
  });
}
