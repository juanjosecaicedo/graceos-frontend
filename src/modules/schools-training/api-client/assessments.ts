import { CrudApi } from "@/lib/api/CrudApi";
import {
  CourseAssessmentFilters,
  CourseAssessmentResource,
  CourseAssessmentResults,
  CourseAssessmentsCollection,
  SaveCourseAssessmentData,
} from "../types";

/** Course evaluations (lesson quizzes and final exam) via /api/course-assessments. */
class CourseAssessmentsApi extends CrudApi<
  { data: CourseAssessmentResource },
  CourseAssessmentsCollection,
  CourseAssessmentFilters,
  SaveCourseAssessmentData,
  SaveCourseAssessmentData
> {
  constructor() {
    super("/api", "/course-assessments");
  }

  async results(id: string | number): Promise<{ data: CourseAssessmentResults }> {
    return this.request(`/course-assessments/${id}/results`, { method: "GET" });
  }

  async resetAttempt(id: string | number, attemptId: string | number): Promise<{ message: string }> {
    return this.request(`/course-assessments/${id}/attempts/${attemptId}`, { method: "DELETE" });
  }
}

export const courseAssessmentsApi = new CourseAssessmentsApi();
