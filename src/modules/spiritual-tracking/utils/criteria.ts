import type { SpiritualBreakdown, SpiritualTrackingAttributes } from "../types";

interface Criterion {
  key: keyof SpiritualBreakdown;
  max: number;
}

/** What the member takes part in. Adds up to `participation_score`. */
export const PARTICIPATION_CRITERIA: Criterion[] = [
  { key: "service_attendance", max: 15 },
  { key: "event_attendance", max: 25 },
  { key: "team", max: 10 },
  { key: "daily_challenge", max: 15 },
];

export const MAX_PARTICIPATION = PARTICIPATION_CRITERIA.reduce((total, { max }) => total + max, 0);

/** What the member already has: it does not measure current activity. */
export const BACKGROUND_CRITERIA: Criterion[] = [
  { key: "seniority", max: 10 },
  { key: "baptized", max: 5 },
];

/** Only shown to members who hold the position. */
export const POSITION_CRITERIA: Criterion[] = [
  { key: "pastor", max: 10 },
  { key: "church_responsible", max: 10 },
];

/** Records and not points: one service in many years rounds to 0 points. */
export function hasRecords(attributes: SpiritualTrackingAttributes, key: keyof SpiritualBreakdown) {
  if (attributes.spiritual_breakdown[key] > 0) return true;
  if (key === "service_attendance") return attributes.service_attendance_count > 0;
  if (key === "event_attendance") return attributes.event_attendance_count > 0;
  return key === "daily_challenge" && attributes.daily_challenge_answers > 0;
}

/** 5 → "5", 13.75 → "13.8", 0.01 → "< 0.1". */
export const formatPoints = (value: number) =>
  value > 0 && value < 0.05 ? "< 0.1" : String(Number(value.toFixed(1)));
