import { GroupCompetitionResource, SaveGroupCompetitionData } from "../../types";
import { CompetitionFormValues } from "../../validations/competition";

const today = () => new Date().toLocaleDateString("en-CA");

const endOfMonth = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).toLocaleDateString("en-CA");
};

export function toCompetitionFormValues(
  initial: GroupCompetitionResource | undefined,
  defaults: { churchId: number | null; quorum: number; scoring: "average" | "total" },
): CompetitionFormValues {
  const c = initial?.attributes;

  return {
    church_id: c?.church_id ?? (defaults.churchId as number),
    name: c?.name ?? "",
    starts_on: c?.starts_on ?? today(),
    ends_on: c?.ends_on ?? endOfMonth(),
    scoring: c?.scoring ?? defaults.scoring,
    prize: c?.prize ?? "",
    quorum_percent: c?.quorum_percent ?? defaults.quorum,
    all_groups: c?.all_groups ?? true,
    small_group_ids: c?.small_group_ids ?? [],
    notify_members: c?.notify_members ?? true,
  };
}

export function toCompetitionPayload(values: CompetitionFormValues): SaveGroupCompetitionData {
  return {
    ...values,
    name: values.name.trim(),
    prize: values.prize.trim() === "" ? null : values.prize.trim(),
    small_group_ids: values.all_groups ? [] : values.small_group_ids,
  };
}
