import { WorshipPlanFilters } from "./plan-payloads";
import { WorshipSongFilters } from "./songs";

export const worshipKeys = {
  all: ["worship"] as const,
  teams: (churchId: number) => ["worship", "teams", churchId] as const,
  availableTeams: (churchId: number) =>
    ["worship", "teams", "available", churchId] as const,
  positions: (churchId: number) => ["worship", "positions", churchId] as const,
  organizers: (churchId: number) => ["worship", "organizers", churchId] as const,
  unavailabilities: (churchId: number, from: string, to: string) =>
    ["worship", "unavailabilities", churchId, from, to] as const,
  planSourcesAll: () => ["worship", "plan-sources"] as const,
  planSources: (churchId: number, from?: string, to?: string) =>
    ["worship", "plan-sources", churchId, from, to] as const,
  plans: () => ["worship", "plans"] as const,
  planList: (filters: WorshipPlanFilters) =>
    ["worship", "plans", "list", filters] as const,
  planDetail: (id: string | number) =>
    ["worship", "plans", "detail", String(id)] as const,
  planAvailabilityAll: () => ["worship", "plans", "availability"] as const,
  planAvailability: (id: string | number) =>
    ["worship", "plans", "availability", String(id)] as const,
  songs: () => ["worship", "songs"] as const,
  songList: (filters: WorshipSongFilters) =>
    ["worship", "songs", "list", filters] as const,
  songFacets: (churchId: number, scope: "own" | "shared") =>
    ["worship", "songs", "facets", churchId, scope] as const,
  songDetail: (id: string | number, key?: string) =>
    ["worship", "songs", "detail", String(id), key ?? ""] as const,
  songFolders: (churchId: number) =>
    ["worship", "songs", "folders", churchId] as const,
  songFiles: (id: string | number) =>
    ["worship", "songs", "files", String(id)] as const,
  templates: (churchId: number) => ["worship", "templates", churchId] as const,
  templateDetail: (id: string | number) =>
    ["worship", "templates", "detail", String(id)] as const,
  reminderRules: (churchId: number) =>
    ["worship", "reminder-rules", churchId] as const,
};
