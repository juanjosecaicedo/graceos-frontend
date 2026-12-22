export type LessonCommentType = "question" | "comment" | "suggestion";
export type LessonCommentStatus = "unanswered" | "resolved" | "hidden";

export interface LessonCommentAuthor {
  member_id: number | null;
  user_id: number | null;
  name: string;
  initials: string;
  color: string | null;
  avatar_url?: string | null;
  role: "member" | "tutor" | "staff";
}

export interface LessonComment {
  id: number;
  course_lesson_id: number;
  parent_id: number | null;
  type: LessonCommentType;
  body: string;
  author: LessonCommentAuthor;
  is_pinned: boolean;
  is_resolved: boolean;
  accepted_reply_id: number | null;
  is_edited: boolean;
  is_hidden: boolean;
  created_at: string;
  lesson_name?: string | null;
  replies_count?: number;
  replies?: LessonComment[];
}

export interface LessonCommentsResponse {
  data: LessonComment[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}

export interface LessonCommentFilters extends Record<string, unknown> {
  course_id: number | string;
  course_lesson_id?: number | string;
  type?: LessonCommentType;
  status?: LessonCommentStatus;
  page?: number;
  per_page?: number;
}

export interface ReplyLessonCommentData {
  course_lesson_id: number;
  parent_id?: number;
  body: string;
}

export interface ModerateLessonCommentData {
  is_pinned?: boolean;
  is_resolved?: boolean;
  is_hidden?: boolean;
}
