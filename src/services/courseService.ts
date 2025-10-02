import { NewCourse, courses } from "@/drizzle/schema";
import { CourseRepository } from "@/repositories/courseRepository";
import { BaseService, ServiceContext } from "@/services/baseService";
import { AuditLogService } from "@/services/auditLogService";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class CourseServiceClass extends BaseService<typeof CourseRepository, NewCourse, any> {
  constructor() {
    super(CourseRepository);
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

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewCourse & { id: number }> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "courses",
          entityId: String(data.id),
          description: `Curso creado: ${data.title ?? data.id}`,
          metadata: { payload: data },
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    return data;
  }

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "courses",
          entityId: String(id),
          description: `Curso actualizado: ${data?.[0]?.title ?? id}`,
          metadata: { payload: data },
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterUpdate) failed:", e)
      }
    }
    return data;
  }

  protected async afterDelete(id: number, data: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "DELETE",
          entity: "courses",
          entityId: String(id),
          description: `Curso eliminado: ${id}`,
          metadata: { payload: data },
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return data;
  }
}

export const CourseService = new CourseServiceClass();
