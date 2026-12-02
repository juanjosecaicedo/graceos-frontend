import { WorshipSongPart } from "./songs";

/** A section kept once by the smart importer, however many times it is played. */
export interface WorshipAnalyzedSection {
  slug: string;
  name: string;
  content: string;
  occurrences: number;
}

/** A song read from text or a file by POST /worship/songs/analyze. Nothing is saved yet. */
export interface WorshipSongAnalysis {
  title: string;
  artist: string | null;
  default_key: string;
  capo: number | null;
  tempo: number | null;
  time_signature: string | null;
  ccli_number: string | null;
  copyright: string | null;
  content: string;
  structure: WorshipSongPart[];
  section_notes: Record<string, string> | null;
  sections: WorshipAnalyzedSection[];
  /** The structure as section slugs, in playing order. */
  arrangement: string[];
  warnings: string[];
  stats: { occurrences: number; sections: number; parts: number };
}

export interface WorshipSongAnalysisResult {
  data: WorshipSongAnalysis;
  meta: { pdf_supported: boolean };
}

/** Pasted text or one file: what the generator sends to be read. */
export type WorshipSongAnalysisInput = { churchId: number } & ({ text: string } | { file: File });
