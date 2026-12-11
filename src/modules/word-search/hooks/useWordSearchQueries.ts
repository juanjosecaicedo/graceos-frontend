import { useQuery } from "@tanstack/react-query";
import { wordSearchLevelsApi } from "../api-client/levels";
import { wordSearchThemesApi } from "../api-client/themes";
import { wordSearchWorldsApi } from "../api-client/worlds";
import { wordSearchKeys } from "../types";

export function useWordSearchSummary() {
  return useQuery({
    queryKey: wordSearchKeys.summary(),
    queryFn: () => wordSearchWorldsApi.summary(),
    select: (res) => res.data,
  });
}

export function useWordSearchWorlds() {
  return useQuery({
    queryKey: wordSearchKeys.worlds(),
    queryFn: () => wordSearchWorldsApi.index({}),
    select: (res) => res.data,
  });
}

export function useWordSearchWorld(id: string | number | undefined) {
  return useQuery({
    queryKey: wordSearchKeys.world(id ?? "none"),
    queryFn: () => wordSearchWorldsApi.get(id as string),
    enabled: Boolean(id),
    select: (res) => res.data,
  });
}

export function useWordSearchLevel(id: string | number | undefined) {
  return useQuery({
    queryKey: wordSearchKeys.level(id ?? "none"),
    queryFn: () => wordSearchLevelsApi.get(id as string),
    enabled: Boolean(id),
    select: (res) => res.data,
  });
}

export function useWordSearchThemes() {
  return useQuery({
    queryKey: wordSearchKeys.themes(),
    queryFn: () => wordSearchThemesApi.index({}),
    select: (res) => res.data,
  });
}

export function useWordSearchTheme(id: string | number | undefined) {
  return useQuery({
    queryKey: wordSearchKeys.theme(id ?? "none"),
    queryFn: () => wordSearchThemesApi.get(id as string),
    enabled: Boolean(id),
    select: (res) => res.data,
  });
}
