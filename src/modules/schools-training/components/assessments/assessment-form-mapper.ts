import { CourseAssessmentResource, SaveCourseAssessmentData } from "../../types";
import { AssessmentFormValues, emptyQuestion } from "../../validations/assessment";

/** Form values from a saved evaluation, or sensible defaults for a new one. */
export const toAssessmentFormValues = (resource?: CourseAssessmentResource, lessonId?: number | null): AssessmentFormValues => {
  const a = resource?.attributes;
  if (!a) {
    return {
      course_lesson_id: lessonId ?? null,
      title: "",
      description: "",
      passing_score: 70,
      max_attempts: 2,
      time_limit_minutes: null,
      shuffle_questions: true,
      shuffle_options: false,
      answers_visibility: "after_submit",
      is_required: true,
      is_published: false,
      questions: [emptyQuestion()],
    };
  }
  return {
    course_lesson_id: a.course_lesson_id,
    title: a.title,
    description: a.description ?? "",
    passing_score: a.passing_score,
    max_attempts: a.max_attempts,
    time_limit_minutes: a.time_limit_minutes,
    shuffle_questions: a.shuffle_questions,
    shuffle_options: a.shuffle_options,
    answers_visibility: a.answers_visibility,
    is_required: a.is_required,
    is_published: a.is_published,
    questions: (a.questions ?? []).map((q) => ({
      prompt: q.prompt,
      explanation: q.explanation ?? "",
      points: q.points,
      correct_index: Math.max(0, q.options.findIndex((o) => o.is_correct)),
      options: q.options.map((o) => ({ text: o.text })),
    })),
  };
};

/** Payload for Laravel; questions are left out when they can no longer change. */
export const toAssessmentPayload = (v: AssessmentFormValues, courseId: number, questionsLocked: boolean): SaveCourseAssessmentData => ({
  course_id: courseId,
  course_lesson_id: v.course_lesson_id,
  title: v.title.trim(),
  description: v.description.trim() || null,
  passing_score: v.passing_score,
  max_attempts: v.max_attempts,
  time_limit_minutes: v.time_limit_minutes,
  shuffle_questions: v.shuffle_questions,
  shuffle_options: v.shuffle_options,
  answers_visibility: v.answers_visibility,
  is_required: v.is_required,
  is_published: v.is_published,
  ...(!questionsLocked && {
    questions: v.questions.map((q) => ({
      prompt: q.prompt.trim(),
      explanation: q.explanation.trim() || null,
      points: q.points,
      options: q.options.map((o, i) => ({ text: o.text.trim(), is_correct: i === q.correct_index })),
    })),
  }),
});
