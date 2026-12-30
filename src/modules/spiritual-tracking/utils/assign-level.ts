import type { SpiritualLevelFilter, SpiritualTrackingCollection } from "../types";
import { toLevelFilter } from "./levels";

/** The list with the member's new level, and the totals per level moved with it. */
export function withAssignedLevel(
  list: SpiritualTrackingCollection,
  memberId: string,
  level: SpiritualLevelFilter,
): SpiritualTrackingCollection {
  const member = list.data.find((item) => item.id === memberId);
  if (!member) return list;

  const summary = list.meta.summary;
  const previous = toLevelFilter(member.attributes.spiritual_level);
  const levels = summary && { ...summary.levels };
  if (levels) {
    levels[previous] -= 1;
    levels[level] += 1;
  }

  return {
    ...list,
    data: list.data.map((item) =>
      item.id === memberId
        ? { ...item, attributes: { ...item.attributes, spiritual_level: level === "unassigned" ? null : level } }
        : item,
    ),
    meta: { ...list.meta, summary: summary && levels ? { ...summary, levels } : summary },
  };
}
