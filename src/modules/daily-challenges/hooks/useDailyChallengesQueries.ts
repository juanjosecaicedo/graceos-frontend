import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { dailyChallengesApi } from "../api-client/daily-challenges";
import {
  CalendarFilters,
  DailyChallengeFilters,
  LeaderboardFilters,
  LeaderboardPeriod,
  dailyChallengeKeys,
} from "../types";

export const useDailyChallenges = (filters: DailyChallengeFilters = {}) =>
  useQuery({
    queryKey: dailyChallengeKeys.list(filters),
    queryFn: () => dailyChallengesApi.index(filters),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60,
  });

export const useDailyChallenge = (id: string | number | undefined) =>
  useQuery({
    queryKey: dailyChallengeKeys.detail(id ?? ""),
    queryFn: () => dailyChallengesApi.get(id!),
    enabled: Boolean(id),
    staleTime: 1000 * 60,
  });

export const useDailyChallengeCalendar = (filters: CalendarFilters) =>
  useQuery({
    queryKey: dailyChallengeKeys.calendar(filters),
    queryFn: () => dailyChallengesApi.calendar(filters),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60,
  });

export const useDailyChallengeStats = (id: string | number | undefined, enabled = true) =>
  useQuery({
    queryKey: dailyChallengeKeys.stats(id ?? ""),
    queryFn: () => dailyChallengesApi.stats(id!),
    enabled: Boolean(id) && enabled,
    staleTime: 1000 * 60,
  });

export const useDailyChallengeLeaderboard = (filters: LeaderboardFilters, enabled = true) =>
  useQuery({
    queryKey: dailyChallengeKeys.leaderboard(filters),
    queryFn: () => dailyChallengesApi.leaderboard(filters),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: 1000 * 60,
  });

export const useDailyChallengeSummary = (churchId?: number | string, period: LeaderboardPeriod = "month", enabled = true) =>
  useQuery({
    queryKey: dailyChallengeKeys.summary(churchId, period),
    queryFn: () => dailyChallengesApi.summary(churchId, period),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: 1000 * 60,
  });
