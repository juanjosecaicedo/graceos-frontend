import { ApiResource } from "@/types/Api";
import { WorshipPlanResource } from "./plans";

export type WorshipReminderAudience = "pending" | "everyone";

export interface WorshipTemplateMoment {
  id?: number;
  position?: number;
  title: string;
  description?: string | null;
  duration_minutes?: number | null;
}

export interface WorshipTemplateSlot {
  id?: number;
  worship_position_id: number;
  position_name?: string | null;
  member_id?: number | null;
  full_name?: string | null;
  worship_team_id?: number | null;
}

export interface WorshipTemplateAttributes {
  church_id: number;
  name: string;
  plan_title: string | null;
  notes: string | null;
  moments?: WorshipTemplateMoment[];
  slots?: WorshipTemplateSlot[];
  reminder_rules?: {
    id: number;
    days_before: number;
    time: string;
    audience: WorshipReminderAudience;
  }[];
}

export type WorshipTemplateResource = ApiResource<WorshipTemplateAttributes>;

export interface SaveWorshipTemplatePayload {
  church_id?: number;
  name: string;
  plan_title?: string | null;
  notes?: string | null;
  moments?: {
    title: string;
    description?: string | null;
    duration_minutes?: number | null;
  }[];
  slots?: {
    worship_position_id: number;
    member_id?: number | null;
    worship_team_id?: number | null;
  }[];
}

export interface WorshipTemplatePlanMeta {
  skipped: {
    member_id: number;
    full_name: string;
    worship_position_id: number;
    position_name: string;
    reason: string;
  }[];
  warnings: {
    member_id: number;
    full_name: string;
    position_name: string;
    conflicts: { type: string; detail?: string }[];
  }[];
  open_positions: {
    worship_position_id: number;
    position_name: string;
  }[];
}

export interface WorshipTemplatePlanResponse {
  data: WorshipPlanResource;
  meta: WorshipTemplatePlanMeta;
}

export interface WorshipReminderRuleAttributes {
  church_id: number;
  worship_template_id: number | null;
  days_before: number;
  time: string;
  audience: WorshipReminderAudience;
}

export type WorshipReminderRuleResource =
  ApiResource<WorshipReminderRuleAttributes>;

export interface SaveWorshipReminderRulePayload {
  church_id?: number;
  worship_template_id?: number | null;
  days_before: number;
  time: string;
  audience: WorshipReminderAudience;
}
