import { useQuery } from "@tanstack/react-query";
import { dailyChallengeGameApi } from "../api-client/daily-challenge-game";
import { groupCompetitionsApi } from "../api-client/group-competitions";
import { GroupCompetitionFilters, dailyChallengeKeys } from "../types";

export const useChallengeMissions = () =>
  useQuery({ queryKey: dailyChallengeKeys.missions(), queryFn: () => dailyChallengeGameApi.missions() });

export const useChallengeLeagues = (week?: string) =>
  useQuery({ queryKey: dailyChallengeKeys.leagues(week), queryFn: () => dailyChallengeGameApi.leagues(week) });

export const useChallengeBadges = () =>
  useQuery({ queryKey: dailyChallengeKeys.badges(), queryFn: () => dailyChallengeGameApi.badges() });

export const useGroupCompetitions = (filters: GroupCompetitionFilters = {}) =>
  useQuery({
    queryKey: dailyChallengeKeys.competitionList(filters),
    queryFn: () => groupCompetitionsApi.index(filters),
  });

export const useGroupCompetition = (id?: string | number) =>
  useQuery({
    queryKey: dailyChallengeKeys.competition(id ?? ""),
    queryFn: () => groupCompetitionsApi.get(id!),
    enabled: id !== undefined && id !== "",
  });
