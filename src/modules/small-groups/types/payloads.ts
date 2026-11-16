import {
  SmallGroupCategory,
  SmallGroupMeetingDay,
  SmallGroupStatus,
} from "./models";

export interface SmallGroupFilters extends Record<string, unknown> {
  search?: string;
  church_id?: number;
  category?: SmallGroupCategory;
  meeting_day?: SmallGroupMeetingDay;
  status?: SmallGroupStatus;
  page?: number;
  per_page?: number;
}

export interface CreateSmallGroupData {
  church_id?: number;
  leader_member_id?: number | null;
  host_member_id?: number | null;
  name: string;
  description?: string | null;
  category?: SmallGroupCategory;
  meeting_day?: SmallGroupMeetingDay | null;
  meeting_time?: string | null;
  address?: string | null;
  capacity?: number | null;
  is_open?: boolean;
  status?: SmallGroupStatus;
}

export type UpdateSmallGroupData = Partial<CreateSmallGroupData>;

export interface CreateSmallGroupSessionData {
  date: string;
  topic: string;
  notes?: string | null;
  visitors_count?: number;
  attendances?: Array<{ member_id: number; present: boolean }>;
}
