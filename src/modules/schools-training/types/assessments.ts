import { ApiResource } from "@/types/Api";

export type AnswersVisibility = "never" | "after_submit" | "after_pass";

export interface AssessmentOptionAttributes {
  id?: number;
  position?: number;
  letter?: string;
  text: string;
  is_correct: boolean;
}

export interface AssessmentQuestionAttributes {
  id?: number;
  position?: number;
  prompt: string;
  explanation: string | null;
  points: number;
  options: AssessmentOptionAttributes[];
}

export interface CourseAssessmentAttributes {
  course_id: number;
  course_lesson_id: number | null;
  lesson_name?: string | null;
  is_final: boolean;
  title: string;
  description: string | null;
  passing_score: number;
  max_attempts: number;
  time_limit_minutes: number | null;
  shuffle_questions: boolean;
  shuffle_options: boolean;
  answers_visibility: AnswersVisibility;
  is_required: boolean;
  is_published: boolean;
  questions_count: number | null;
  attempts_count: number | null;
  questions_locked: boolean | null;
  questions?: AssessmentQuestionAttributes[];
  created_at: string;
  updated_at: string;
}

export type CourseAssessmentResource = ApiResource<CourseAssessmentAttributes>;

export interface CourseAssessmentsCollection {
  data: CourseAssessmentResource[];
}

export interface CourseAssessmentFilters extends Record<string, unknown> {
  course_id: number | string;
  course_lesson_id?: number | string;
}

export type SaveCourseAssessmentData = Omit<
  CourseAssessmentAttributes,
  "lesson_name" | "is_final" | "questions_count" | "attempts_count" | "questions_locked" | "created_at" | "updated_at" | "questions"
> & { questions?: AssessmentQuestionAttributes[] };

export interface AssessmentMemberResult {
  member_avatar_url?: string | null;
  member_id: number;
  member_name: string;
  member_color: string | null;
  attempts_used: number;
  attempts_left: number;
  best_score: number | null;
  last_score: number | null;
  passed: boolean;
  last_attempt_id: number;
  last_submitted_at: string | null;
}

export interface AssessmentQuestionResult {
  question_id: number;
  position: number;
  prompt: string;
  answered: number;
  correct_rate: number | null;
}

export interface CourseAssessmentResults {
  assessment_id: number;
  passing_score: number;
  members_count: number;
  passed_count: number;
  average_best_score: number | null;
  members: AssessmentMemberResult[];
  questions: AssessmentQuestionResult[];
}
