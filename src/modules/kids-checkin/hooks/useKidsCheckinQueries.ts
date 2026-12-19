import { useQuery } from "@tanstack/react-query";
import { kidsCheckinApi } from "../api-client/kids-checkin";
import { kidRoomKeys, kidsCheckinKeys } from "../types";

const LIVE_REFRESH = 15_000;

export const useKidsCheckinSettings = (churchId?: number) =>
  useQuery({
    queryKey: kidsCheckinKeys.settings(churchId),
    queryFn: () => kidsCheckinApi.settings(churchId),
    enabled: Boolean(churchId),
  });

export const useKidsCheckinLive = (churchId?: number) =>
  useQuery({
    queryKey: kidsCheckinKeys.live(churchId),
    queryFn: () => kidsCheckinApi.live(churchId),
    enabled: Boolean(churchId),
    refetchInterval: LIVE_REFRESH,
  });

export const useTodayServices = (churchId?: number) =>
  useQuery({
    queryKey: kidsCheckinKeys.services(churchId),
    queryFn: () => kidsCheckinApi.services(churchId),
    enabled: Boolean(churchId),
  });

export const useFamilySearch = (churchId: number | undefined, term: string) =>
  useQuery({
    queryKey: kidsCheckinKeys.families(churchId, term),
    queryFn: () => kidsCheckinApi.searchFamilies(churchId, term),
    enabled: Boolean(churchId) && term.trim().length >= 3,
  });

export const useKidRoomRoster = (roomId: string | number) =>
  useQuery({
    queryKey: kidRoomKeys.roster(roomId),
    queryFn: () => kidsCheckinApi.roster(roomId),
    refetchInterval: LIVE_REFRESH,
  });

export const useKidCheckin = (id?: string | number) =>
  useQuery({
    queryKey: kidsCheckinKeys.checkin(id ?? ""),
    queryFn: () => kidsCheckinApi.checkin(id as string | number),
    enabled: Boolean(id),
  });
