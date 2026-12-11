import { GridCell, WordSearchDirection, WordSearchPlacement } from "../../types";

const STEPS: Record<WordSearchDirection, [number, number]> = {
  E: [0, 1], S: [1, 0], SE: [1, 1], NE: [-1, 1], W: [0, -1], N: [-1, 0], NW: [-1, -1], SW: [1, -1],
};

export const cellKey = (row: number, col: number) => `${row}:${col}`;

/** Cells a word covers from its first letter, as "row:col" keys. */
export function wordCells(word: string, placement: WordSearchPlacement): string[] {
  const [dr, dc] = STEPS[placement.direction];
  return Array.from(word).map((_, i) => cellKey(placement.row + dr * i, placement.col + dc * i));
}

export function placementCells(placements: Record<string, WordSearchPlacement>): Set<string> {
  return new Set(Object.entries(placements).flatMap(([word, p]) => wordCells(word, p)));
}

export function hiddenCellKeys(cells: GridCell[]): Set<string> {
  return new Set(cells.map(([r, c]) => cellKey(r, c)));
}
