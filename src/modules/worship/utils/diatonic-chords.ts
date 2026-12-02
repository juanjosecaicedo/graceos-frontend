const SHARPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLATS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const FLAT_KEYS = ["F", "Bb", "Eb", "Ab", "Db", "Gb", "Dm", "Gm", "Cm", "Fm", "Bbm", "Ebm"];

const MAJOR = [[0, ""], [2, "m"], [4, "m"], [5, ""], [7, ""], [9, "m"], [11, "dim"]] as const;
const MINOR = [[0, "m"], [2, "dim"], [3, ""], [5, "m"], [7, "m"], [8, ""], [10, ""]] as const;

function pitch(note: string) {
  const index = SHARPS.indexOf(note);
  return index >= 0 ? index : FLATS.indexOf(note);
}

/**
 * The chords that fit a key, for the chord toolbar of the editor: the seven of the
 * scale first, then common variants (sevenths, sus and slash chords).
 */
export function diatonicChords(key: string): { main: string[]; variants: string[] } {
  const minor = key.endsWith("m");
  const root = pitch(minor ? key.slice(0, -1) : key);
  if (root < 0) return { main: [], variants: [] };

  const scale = FLAT_KEYS.includes(key) ? FLATS : SHARPS;
  const note = (interval: number) => scale[(root + interval) % 12];
  const main = (minor ? MINOR : MAJOR).map(([interval, quality]) => `${note(interval)}${quality}`);
  const [one, , , four, five] = main;
  const variants = minor
    ? [`${five.replace(/m$/, "")}7`, `${one}7`, `${four}7`, `${note(10)}/${note(2)}`]
    : [`${five}7`, `${one}maj7`, `${five}sus4`, `${four}/${one}`, `${one}/${note(4)}`, `${note(2)}m7`];

  return { main, variants };
}
