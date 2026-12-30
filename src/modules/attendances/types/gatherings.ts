import type { ApiResource } from "@/types/Api";

export type GatheringStatus = "taken" | "missing" | "today" | "upcoming" | "cancelled";

/** A date of a service, or an event. */
export interface Gathering {
  key: string;
  type: "service" | "event";
  service_id: number | null;
  event_id: number | null;
  name: string;
  date: string;
  start_time: string;
  church: { id: number; name: string | null };
  status: GatheringStatus;
  reason: string | null;
  /** Saved on a weekday on which the service does not meet. */
  off_schedule: boolean;
  members: number;
  visitors: number;
  expected: number | null;
}

/** What identifies a gathering in the API and in the URL. */
export type GatheringRef = { service_id: number; date: string } | { event_id: number };

export type GatheringFilters = {
  service_id?: number;
  type?: "service" | "event";
};

export interface GatheringsPage {
  data: ApiResource<Gathering>[];
  meta: { from: string; to: string; has_more: boolean };
}

export interface AttendanceTrend {
  service: { id: number; name: string; day: number };
  /** `present` is null when nobody took attendance. */
  points: { date: string; present: number | null }[];
}

export interface RosterPerson {
  id: number;
  name: string;
  color: string | null;
  avatar_url: string | null;
  is_visitor: boolean;
  present: boolean;
}

export interface RosterResponse {
  data: ApiResource<{ gathering: Gathering; people: RosterPerson[] }>;
}

export type SaveRosterData = GatheringRef & { present: number[]; absent: number[] };

export interface SaveRosterResponse {
  message: string;
  data: { added: number; removed: number; gathering: Gathering };
}

export const PEOPLE_FILTERS = ["stopped", "never", "all"] as const;
export type PeopleFilter = (typeof PEOPLE_FILTERS)[number];

export type PeopleFilters = { filter: PeopleFilter; search?: string; per_page?: number };

export interface AttendancePerson {
  name: string;
  color: string | null;
  avatar_url: string | null;
  last_attendance_on: string | null;
  /** Whether they came in each of the last 8 weeks, oldest first. */
  weeks: boolean[];
  next_visit_on: string | null;
}

export interface PeoplePage {
  data: ApiResource<AttendancePerson>[];
  meta: { current_page: number; last_page: number; total: number; counts: Record<PeopleFilter, number> };
}
