import type { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";
import type { DailyVerseEngagementSummary, DailyVerseGlobalEngagement } from "./engagement";

export * from "./engagement";

export type DailyVerseAssignmentStatus =
  | "scheduled"
  | "notified"
  | "accepted"
  | "submitted"
  | "approved"
  | "changes_requested"
  | "published"
  | "rejected"
  | "expired"
  | "reassigned"
  | "cancelled";

export type DailyVerseFallbackStrategy =
  | "last_published"
  | "fallback_library"
  | "none";

export type DailyVerseContrastEnforcement = "block" | "warn";

export type DailyVerseVideoTranscodeStatus =
  | "pending"
  | "processing"
  | "completed"
  | "skipped"
  | "failed";

export interface DailyVerseStatusLogAttributes {
  assignment_id: number;
  from_status: DailyVerseAssignmentStatus | null;
  from_status_label?: string | null;
  to_status: DailyVerseAssignmentStatus;
  to_status_label?: string | null;
  actor_type: "admin" | "member" | "system";
  changed_by_user_id: number | null;
  changed_by_user_name?: string | null;
  changed_by_member_id: number | null;
  changed_by_member_name?: string | null;
  reason: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface BibleBookOption {
  value: string;
  label: string;
}

export interface DailyVerseAttributes {
  assignment_id: number;
  member_id: number;
  member_name?: string | null;
  member_church_id: number | null;
  member_church_name?: string | null;
  verse_date: string;
  verse_text: string;
  reference_book: string;
  book?: BibleBookOption;
  reference_chapter: number;
  reference_verses: string;
  formatted_reference: string;
  bible_version: string;
  video_path: string | null;
  video_url: string | null;
  video_original_name: string | null;
  video_mime_type: string | null;
  video_size_bytes: number | null;
  video_duration_seconds: number | null;
  video_transcoded: boolean;
  video_transcode_status: string;
  thumbnail_path: string | null;
  thumbnail_url: string | null;
  video_deleted_at: string | null;
  theme_background_type: "solid" | "gradient";
  theme_background_color: string;
  theme_background_gradient_end: string | null;
  theme_text_color: string;
  theme_font: string;
  theme_alignment: "left" | "center" | "right";
  contrast_ratio: number | null;
  meets_wcag_aa: boolean;
  guidelines_confirmed: boolean;
  guidelines_confirmed_at: string | null;
  summary_html?: string | null;
  has_summary?: boolean;
  reactions_count?: number;
  comments_count?: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DailyVerseAssignmentAttributes {
  assigned_date: string;
  active_date: string | null;
  status: DailyVerseAssignmentStatus;
  status_label: string;
  member_id: number;
  member_name?: string | null;
  member_email?: string | null;
  member_phone?: string | null;
  member_church_id: number | null;
  member_church_name?: string | null;
  assigned_by: number | null;
  assigned_by_name?: string | null;
  approved_by: number | null;
  approved_by_name?: string | null;
  reassigned_from_id: number | null;
  notified_at: string | null;
  response_deadline_at: string | null;
  responded_at: string | null;
  upload_deadline_at: string | null;
  submitted_at: string | null;
  approved_at: string | null;
  published_at: string | null;
  rejection_reason: string | null;
  changes_requested_reason: string | null;
  cancellation_reason: string | null;
  notes: string | null;
  reminders_sent_count: number;
  last_reminder_sent_at: string | null;
  upload_reminders_sent_count: number;
  last_upload_reminder_sent_at: string | null;
  daily_verse?: ApiResource<DailyVerseAttributes> | null;
  status_logs?: ApiResource<DailyVerseStatusLogAttributes>[];
  created_at: string;
  updated_at: string;
}

export interface DailyVerseFallbackAttributes {
  title: string | null;
  verse_text: string;
  reference_book: string;
  book?: BibleBookOption;
  reference_chapter: number;
  reference_verses: string;
  formatted_reference: string;
  bible_version: string;
  video_path: string | null;
  video_url: string | null;
  thumbnail_path: string | null;
  thumbnail_url: string | null;
  video_duration_seconds: number | null;
  theme_background_type: "solid" | "gradient";
  theme_background_color: string;
  theme_background_gradient_end: string | null;
  theme_text_color: string;
  theme_font: string;
  theme_alignment: "left" | "center" | "right";
  is_active: boolean;
  sort_order: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface DailyVerseMemberSuggestionAttributes {
  first_name: string;
  last_name: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  document_number: string | null;
  church_id: number | null;
  church_name?: string | null;
  is_pastor: boolean;
  color: string | null;
  last_assigned_date: string | null;
  assignments_count: number;
  church_recent_assignments_count: number;
  church_total_assignments_count: number;
}

export interface DailyVerseColorPreset {
  background: string;
  gradient_end?: string | null;
  text: string;
  name: string;
}

export interface DailyVerseSettings {
  timezone: string;
  notification_channels: string[];
  notice_days_before: number;
  response_deadline_hours: number;
  reminder_count: number;
  reminder_interval_hours: number;
  alert_role_names: string[];
  alert_user_ids: number[];
  video_max_duration_seconds: number;
  video_max_size_mb: number;
  video_allowed_formats: string[];
  video_required: boolean;
  bible_versions: string[];
  max_length: number;
  require_approval: boolean;
  publish_time: string;
  upload_deadline_hours_before: number;
  allow_edit_after_submit: boolean;
  fallback_strategy: DailyVerseFallbackStrategy;
  allowed_colors: DailyVerseColorPreset[];
  allowed_fonts: string[];
  contrast_min_ratio: number;
  contrast_enforcement: DailyVerseContrastEnforcement;
  guidelines: Record<string, string[]>;
  story_duration_seconds: number;
  video_autoplay: boolean;
  metrics_enabled: boolean;
  video_retention_days: number;
  reactions_enabled: boolean;
  reactions_allow_anonymous: boolean;
  comments_enabled: boolean;
  comments_allow_anonymous: boolean;
  comments_max_length: number;
  summary_max_length: number;
}

export interface DailyVerseViewStatsSummary {
  unique_viewers: number;
  story_1_unique_viewers: number;
  story_2_unique_viewers: number;
  story_3_unique_viewers?: number;
  story_1_total_opens: number;
  story_2_total_opens: number;
  story_3_total_opens?: number;
  total_opens: number;
  story_2_completion_rate: number;
  avg_video_progress_percent: number;
}

export interface DailyVerseChurchStatsRow {
  church_id: number | null;
  church_name: string;
  unique_viewers: number;
  story_1_unique_viewers: number;
  story_2_unique_viewers: number;
  total_opens: number;
  avg_video_progress_percent: number;
}

export interface DailyVerseGlobalStats {
  assignments: {
    total: number;
    by_status: Record<string, number>;
    published_count: number;
  };
  views: DailyVerseViewStatsSummary;
  by_church: DailyVerseChurchStatsRow[];
  engagement?: DailyVerseGlobalEngagement;
}

export interface DailyVerseSingleStats {
  daily_verse_id: number;
  verse_date: string;
  views: DailyVerseViewStatsSummary;
  by_church: DailyVerseChurchStatsRow[];
  engagement?: DailyVerseEngagementSummary;
  hidden_comments_count?: number;
}

export interface PublicRespondData {
  already_accepted?: boolean;
  content_token?: string | null;
  content_url?: string | null;
  redirect_path?: string | null;
  assigned_date: string;
  status: DailyVerseAssignmentStatus;
  status_label: string;
  member_name: string | null;
  church_name: string | null;
  assigned_by_name: string | null;
  response_deadline_at: string | null;
  upload_deadline_at?: string | null;
  expires_at: string;
}

export interface PublicContentConfig {
  bible_versions: string[];
  bible_books?: BibleBookOption[];
  max_length: number;
  video_required: boolean;
  video_max_duration_seconds: number;
  video_max_size_mb: number;
  video_allowed_formats: string[];
  allowed_colors: DailyVerseColorPreset[];
  allowed_fonts: string[];
  contrast_min_ratio: number;
  contrast_enforcement: DailyVerseContrastEnforcement;
  allow_edit_after_submit: boolean;
  guidelines: string[];
  summary_max_length?: number;
}

export interface PublicContentData {
  assigned_date: string;
  status: DailyVerseAssignmentStatus;
  status_label: string;
  member_name: string | null;
  church_name: string | null;
  upload_deadline_at: string | null;
  changes_requested_reason: string | null;
  existing_verse: ApiResource<DailyVerseAttributes> | null;
  config: PublicContentConfig;
}

export interface PresignedUploadData {
  upload_url: string;
  headers: Record<string, string | string[]>;
  path: string;
  expires_in_seconds: number;
}

export type DailyVerseResource = ApiResource<DailyVerseAttributes>;
export type DailyVerseAssignmentResource = ApiResource<DailyVerseAssignmentAttributes>;
export type DailyVerseAssignmentCollection = ApiCollection<DailyVerseAssignmentAttributes>;
export type DailyVerseFallbackResource = ApiResource<DailyVerseFallbackAttributes>;
export type DailyVerseFallbackCollection = ApiCollection<DailyVerseFallbackAttributes>;
export type DailyVerseMemberSuggestionResource = ApiResource<DailyVerseMemberSuggestionAttributes>;
export type DailyVerseMemberSuggestionCollection = ApiCollection<DailyVerseMemberSuggestionAttributes>;

export interface DailyVerseAssignmentFilters extends BaseFilters {
  status?: DailyVerseAssignmentStatus | "all";
  from_date?: string;
  to_date?: string;
  church_id?: number;
  member_id?: number;
}

export interface CreateDailyVerseAssignmentInput {
  assigned_date: string;
  member_id: number;
  notes?: string;
  notify_immediately?: boolean;
}

export interface UpdateDailyVerseAssignmentInput {
  assigned_date?: string;
  notes?: string;
}

export interface SubmitDailyVerseContentInput {
  verse_text: string;
  reference_book: string;
  book?: BibleBookOption;
  reference_chapter: number;
  reference_verses: string;
  bible_version: string;
  video_path?: string | null;
  video_original_name?: string | null;
  video_mime_type?: string | null;
  video_size_bytes?: number | null;
  video_duration_seconds?: number | null;
  theme_background_type: "solid" | "gradient";
  theme_background_color: string;
  theme_background_gradient_end?: string | null;
  theme_text_color: string;
  theme_font: string;
  theme_alignment: "left" | "center" | "right";
  summary_html?: string | null;
  guidelines_confirmed: boolean;
}

export interface FallbackVerseInput {
  title?: string | null;
  verse_text: string;
  reference_book: string;
  book?: BibleBookOption;
  reference_chapter: number;
  reference_verses: string;
  bible_version: string;
  video_path?: string | null;
  thumbnail_path?: string | null;
  video_duration_seconds?: number | null;
  theme_background_type: "solid" | "gradient";
  theme_background_color: string;
  theme_background_gradient_end?: string | null;
  theme_text_color: string;
  theme_font: string;
  theme_alignment: "left" | "center" | "right";
  is_active: boolean;
  sort_order: number;
}

export interface PlatformTimezoneOption {
  value: string;
  label: string;
  region: string;
  offset: string;
}
