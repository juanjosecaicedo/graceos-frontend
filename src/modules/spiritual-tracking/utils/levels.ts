import type { SpiritualLevel, SpiritualLevelFilter } from "../types";

export const SPIRITUAL_LEVELS: SpiritualLevel[] = ["new_believer", "growing", "mature", "leader"];
export const LEVEL_FILTERS: SpiritualLevelFilter[] = [...SPIRITUAL_LEVELS, "unassigned"];

/** One hue, from soft to strong, because the levels are steps of the same path. */
export const LEVEL_BAR_CLASS: Record<SpiritualLevelFilter, string> = {
  new_believer: "bg-primary/35",
  growing: "bg-primary/55",
  mature: "bg-primary/75",
  leader: "bg-primary",
  unassigned: "bg-muted-foreground/40",
};

/** Old imports can hold other values: they count as unassigned until someone picks a level. */
export function toLevelFilter(level?: string | null): SpiritualLevelFilter {
  return SPIRITUAL_LEVELS.find((item) => item === level) ?? "unassigned";
}
