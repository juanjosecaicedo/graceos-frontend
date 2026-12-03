/** Filas alineadas por nota: sostenidos, naturales y bemoles. */
export const KEY_ROWS: readonly (readonly (string | null)[])[] = [
  ["C#", "D#", null, "F#", "G#", "A#", null],
  ["C", "D", "E", "F", "G", "A", "B"],
  [null, "Db", "Eb", null, "Gb", "Ab", "Bb"],
]

export function parseKey(value: string) {
  const isMinor = value.endsWith("m")
  return { root: isMinor ? value.slice(0, -1) : value, isMinor }
}

export const buildKey = (root: string, isMinor: boolean) => (isMinor ? `${root}m` : root)

export const prettyKey = (key: string) => key.replace("#", "♯").replace("b", "♭")
