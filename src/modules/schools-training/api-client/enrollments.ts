import { CrudApi } from "@/lib/api/CrudApi";
import { CourseEnrollmentResource, CourseEnrollmentsCollection, CourseEnrollmentFilters, CreateEnrollmentData, UpdateEnrollmentData } from "../types";

class EnrollmentsApi extends CrudApi<{ data: CourseEnrollmentResource }, CourseEnrollmentsCollection, CourseEnrollmentFilters, CreateEnrollmentData, UpdateEnrollmentData> {
  constructor() {
    super('/api/', 'course-enrollments')
  }
}

export const enrollmentsApi = new EnrollmentsApi()
