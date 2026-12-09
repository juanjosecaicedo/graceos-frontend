import { GroupCompetitionResource, SaveGroupCompetitionData } from "../../types";
import { CompetitionFormValues } from "../../validations/competition";

const iso = (d: Date) => d.toLocaleDateString("en-CA");
const inDays = (n: number) => iso(new Date(Date.now() + n * 86_400_000));

export function toCompetitionFormValues(
  initial: GroupCompetitionResource | undefined,
  defaults: { churchId: number | null; quorum: number; scoring: "average" | "total" },
): CompetitionFormValues {
  const c = initial?.attributes;

  return {
    scope: c?.scope ?? "cells",
    church_id: c?.church_id ?? defaults.churchId,
    church_ids: c?.church_ids ?? [],
    name: c?.name ?? "",
    description: c?.description ?? "",
    starts_on: c?.starts_on ?? inDays(8),
    ends_on: c?.ends_on ?? inDays(14),
    scoring: c?.scoring ?? defaults.scoring,
    prize: c?.prize ?? "",
    quorum_percent: c?.quorum_percent ?? defaults.quorum,
    all_groups: c?.all_groups ?? true,
    small_group_ids: c?.small_group_ids ?? [],
    notify_members: c?.notify_members ?? true,
    has_representatives: c?.has_representatives ?? false,
    seats: c?.seats ?? 3,
    applications_start_on: c?.applications_start_on ?? inDays(1),
    applications_end_on: c?.applications_end_on ?? inDays(3),
    voting_start_on: c?.voting_start_on ?? inDays(4),
    voting_end_on: c?.voting_end_on ?? inDays(6),
    questions_per_day: c?.questions_per_day ?? 5,
    image: null,
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function toCompetitionPayload({ image, ...values }: CompetitionFormValues): SaveGroupCompetitionData {
  const trim = (s: string) => (s.trim() === "" ? null : s.trim());
  const reps = values.has_representatives;


  return {
    ...values,
    church_id: values.scope === "cells" ? values.church_id : null,
    church_ids: values.scope === "churches" ? values.church_ids : [],
    name: values.name.trim(),
    description: trim(values.description),
    prize: trim(values.prize),
    small_group_ids: values.all_groups ? [] : values.small_group_ids,
    applications_start_on: reps ? values.applications_start_on : null,
    applications_end_on: reps ? values.applications_end_on : null,
    voting_start_on: reps ? values.voting_start_on : null,
    voting_end_on: reps ? values.voting_end_on : null,
  };
}
