export const KID_ALERT_REASONS = ["crying", "diaper", "feeling_sick", "other"] as const;

/** "3 años 2 meses" style age from months. */
export const splitAge = (months: number | null | undefined) => ({
  years: Math.floor((months ?? 0) / 12),
  months: (months ?? 0) % 12,
});
