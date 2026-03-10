import { NewCourse, courses } from "@/drizzle/schema";
import { CourseRepository } from "@/repositories/courseRepository";
import { BaseService } from "@/services/baseService";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class CourseServiceClass extends BaseService<typeof CourseRepository, NewCourse, any> {
  constructor() {
    super(CourseRepository);
  }

  protected getEntityName(): string {
    return "Cursos";
  }

  protected getFilterConfig() {
    return {
      search: { field: courses.title, type: 'search' as const },
      level: { field: courses.level, type: 'exact' as const },
      status: { field: courses.status, type: 'exact' as const },
      churchId: { field: courses.churchId, type: 'exact' as const },
    };
  }

  protected getSortConfig() {
    return {
      title: courses.title,
      createdAt: courses.createdAt,
      updatedAt: courses.updatedAt,
    };
  }

  protected getDefaultSort() {
    return { field: courses.createdAt, direction: 'desc' as const };
  }

  // Helpers
  async getCourseWithLessons(courseId: number) {
    return this.repository.getCourseWithLessons(courseId);
  }

  async addLesson(courseId: number, data: any) {
    return this.repository.addLesson(courseId, data);
  }

  async updateLesson(lessonId: number, data: any) {
    return this.repository.updateLesson(lessonId, data);
  }

  async enrollMember(courseId: number, memberId: number) {
    return this.repository.enrollMember(courseId, memberId);
  }

  async toggleLessonCompletion(enrollmentId: number, lessonId: number, completed: boolean) {
    return this.repository.toggleLessonCompletion(enrollmentId, lessonId, completed);
  }

  async getMemberProgressForCourse(courseId: number, memberId: number) {
    return this.repository.getMemberProgressForCourse(courseId, memberId);
  }

  async getEnrollmentsWithMembers(courseId: number) {
    return this.repository.getEnrollmentsWithMembers(courseId);
  }

  async deleteEnrollment(enrollmentId: number) {
    return this.repository.deleteEnrollment(enrollmentId);
  }
}

export const CourseService = new CourseServiceClass();
