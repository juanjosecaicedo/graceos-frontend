/** The time signatures offered in the song editor, most common first. */
export const TIME_SIGNATURES = ["4/4", "3/4", "6/8", "2/4", "12/8", "2/2", "5/4", "6/4", "7/8", "9/8"] as const;

/** Radix Select cannot hold an empty value, so "no time signature" uses this. */
export const NO_TIME_SIGNATURE = "none";
