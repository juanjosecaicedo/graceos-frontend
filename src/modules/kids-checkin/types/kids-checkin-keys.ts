import { KidRoomFilters } from "./payloads";

export const kidRoomKeys = {
  all: ["kid-rooms"] as const,
  lists: () => ["kid-rooms", "lists"] as const,
  list: (filters: KidRoomFilters) => ["kid-rooms", "lists", filters] as const,
  details: () => ["kid-rooms", "detail"] as const,
  detail: (id: string | number) => ["kid-rooms", "detail", id] as const,
  roster: (id: string | number) => ["kid-rooms", "roster", id] as const,
};

export const kidsCheckinKeys = {
  all: ["kids-checkin"] as const,
  live: (churchId?: number) => ["kids-checkin", "live", churchId] as const,
  settings: (churchId?: number) => ["kids-checkin", "settings", churchId] as const,
  services: (churchId?: number) => ["kids-checkin", "services", churchId] as const,
  families: (churchId: number | undefined, q: string) => ["kids-checkin", "families", churchId, q] as const,
  checkin: (id: string | number) => ["kids-checkin", "checkin", id] as const,
};
