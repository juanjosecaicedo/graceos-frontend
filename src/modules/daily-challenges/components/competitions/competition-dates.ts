import { GroupCompetitionAttributes } from "../../types";

const DAY = 86_400_000;
export const parseDay = (d: string) => new Date(`${d}T12:00:00`);
export const todayIso = () => new Date().toLocaleDateString("en-CA");
export const daysBetween = (from: string, to: string) => Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / DAY);

export const formatDay = (d: string | null, locale: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  d ? parseDay(d).toLocaleDateString(locale, opts) : "—";

/** Questions the competition needs: one round per day with `questions_per_day` each. */
export const expectedQuestions = (c: GroupCompetitionAttributes) =>
  c.has_representatives ? (daysBetween(c.starts_on, c.ends_on) + 1) * c.questions_per_day : 0;

/** Units taking part: the churches, or the cells. */
export const unitsCount = (c: GroupCompetitionAttributes) => (c.scope === "churches" ? c.churches_count : c.groups_count) ?? 0;

/** Translation key and params of the short note under the stage badge. */
export function stageNote(c: GroupCompetitionAttributes, locale: string): [string, Record<string, string | number>] {
  const today = todayIso();
  switch (c.stage) {
    case "draft": return ["draft", {}];
    case "applications": return ["applications", { count: Math.max(daysBetween(today, c.applications_end_on!) + 1, 0) }];
    case "voting": return ["voting", { date: formatDay(c.voting_end_on, locale) }];
    case "scheduled": return ["scheduled", { date: formatDay(c.starts_on, locale) }];
    case "active": return ["active", { day: daysBetween(c.starts_on, today) + 1, total: daysBetween(c.starts_on, c.ends_on) + 1 }];
    default: return c.winner_name ? ["finished", { name: c.winner_name }] : ["finished_no_winner", {}];
  }
}
