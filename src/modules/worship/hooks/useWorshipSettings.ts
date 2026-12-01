"use client";

import { useQuery } from "@tanstack/react-query";
import { worshipSettingsApi } from "../api-client";
import { worshipKeys } from "../types";

export function useWorshipTeams(churchId: number) {
  return useQuery({
    queryKey: worshipKeys.teams(churchId),
    queryFn: () => worshipSettingsApi.getTeams(churchId),
    enabled: churchId > 0,
  });
}

export function useAvailableWorshipTeams(churchId: number, enabled = true) {
  return useQuery({
    queryKey: worshipKeys.availableTeams(churchId),
    queryFn: () => worshipSettingsApi.getAvailableTeams(churchId),
    enabled: churchId > 0 && enabled,
  });
}

export function useWorshipPositions(churchId: number) {
  return useQuery({
    queryKey: worshipKeys.positions(churchId),
    queryFn: () => worshipSettingsApi.getPositions(churchId),
    enabled: churchId > 0,
  });
}

export function useWorshipOrganizers(churchId: number) {
  return useQuery({
    queryKey: worshipKeys.organizers(churchId),
    queryFn: () => worshipSettingsApi.getOrganizers(churchId),
    enabled: churchId > 0,
  });
}

export function useWorshipUnavailabilities(
  churchId: number,
  from: string,
  to: string,
  enabled = true,
) {
  return useQuery({
    queryKey: worshipKeys.unavailabilities(churchId, from, to),
    queryFn: () => worshipSettingsApi.getUnavailabilities(churchId, from, to),
    enabled: churchId > 0 && Boolean(from) && Boolean(to) && enabled,
  });
}
