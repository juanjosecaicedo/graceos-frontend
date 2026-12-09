import { useQuery } from "@tanstack/react-query";
import { groupCompetitionsApi } from "../api-client/group-competitions";
import { dailyChallengeKeys } from "../types";

/** Units of a competition with their vote totals, and the candidates of one unit. */
export const useCompetitionCandidates = (id: string, unitId?: number | null, enabled = true) =>
  useQuery({
    queryKey: dailyChallengeKeys.competitionCandidates(id, unitId),
    queryFn: () => groupCompetitionsApi.candidates(id, unitId),
    enabled,
  });

/** Every round of a competition with its questions. */
export const useCompetitionRounds = (id: string, enabled = true) =>
  useQuery({
    queryKey: dailyChallengeKeys.competitionRounds(id),
    queryFn: () => groupCompetitionsApi.rounds(id),
    enabled,
  });
