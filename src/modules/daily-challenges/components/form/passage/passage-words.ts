import { DailyChallengeDifficulty } from "../../../types";

/** Words are separated by spaces and keep their punctuation, as in the API. */
export const splitPassage = (text: string): string[] => text.trim().split(/\s+/u).filter(Boolean);

/** The word without the punctuation around it: "padre." → "padre". */
export const bareWord = (word: string): string => word.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, "");

/** Points per right word and the bonus for a perfect passage (same as the API). */
export const PASSAGE_POINTS: Record<DailyChallengeDifficulty, number> = { easy: 3, medium: 4, hard: 6 };
export const PASSAGE_PERFECT_BONUS = 5;

/** How many hidden words suit each difficulty. */
export const RECOMMENDED_BLANKS: Record<DailyChallengeDifficulty, [number, number]> = {
  easy: [3, 4],
  medium: [4, 6],
  hard: [5, 8],
};

const STOP_WORDS = new Set([
  "a", "al", "como", "con", "de", "del", "el", "en", "es", "la", "las", "le", "les", "lo", "los", "mas", "me",
  "mi", "mis", "no", "nos", "o", "para", "por", "porque", "que", "se", "si", "sin", "su", "sus", "te", "tu",
  "un", "una", "y", "ya", "the", "and", "of", "to", "in", "for", "that", "is", "his", "her", "he", "she",
]);

const normalize = (word: string) => bareWord(word).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Whether hiding the word teaches little (articles, prepositions, very short words). */
export const isMinorWord = (word: string) => {
  const w = normalize(word);
  return w.length < 3 || STOP_WORDS.has(w);
};

/**
 * Key words to hide, spread over the passage: the longest words that are not
 * articles or prepositions, as many as the difficulty's upper recommendation.
 */
export function suggestBlanks(words: string[], difficulty: DailyChallengeDifficulty): number[] {
  const wanted = RECOMMENDED_BLANKS[difficulty][1];
  const candidates = words
    .map((word, index) => ({ index, length: bareWord(word).length }))
    .filter(({ index }) => !isMinorWord(words[index]) && bareWord(words[index]) !== "");
  const chunk = Math.max(1, Math.ceil(candidates.length / wanted));
  const picked: number[] = [];

  for (let start = 0; start < candidates.length && picked.length < wanted; start += chunk) {
    const slice = candidates.slice(start, start + chunk);
    picked.push(slice.reduce((best, c) => (c.length > best.length ? c : best)).index);
  }

  return picked.sort((a, b) => a - b);
}
