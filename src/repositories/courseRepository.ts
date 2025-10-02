import { courses, courseLessons, courseEnrollments, lessonProgress, NewCourse, NewCourseLesson, members } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SearchCriteriaBuilder, SortOptions, getTotalCount } from "@/lib/searchCriteriaBuilder";
import { db } from "@/drizzle/db";
import { and, count, desc, eq, inArray, sql } from "drizzle-orm";

class CourseRepositoryClass extends BaseRepository<typeof courses, NewCourse, any> {
  constructor() {
    super(courses, courses.id);
  }

  async updateLesson(lessonId: number, data: Partial<NewCourseLesson>) {
    await db.update(courseLessons).set(data as any).where(eq(courseLessons.id, lessonId))
    return await db.select().from(courseLessons).where(eq(courseLessons.id, lessonId)).limit(1)
  }

  async deleteEnrollment(enrollmentId: number) {
    // Delete progress rows first
    await db.delete(lessonProgress).where(eq(lessonProgress.enrollmentId, enrollmentId))
    // Then delete the enrollment
    await db.delete(courseEnrollments).where(eq(courseEnrollments.id, enrollmentId))
    return { id: enrollmentId }
  }

  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string; level?: string; status?: string; churchId?: number } = {},
    sortOptions?: SortOptions,
  ) {
    const filterConfig = {
      search: { field: courses.title, type: 'search' as const },
      level: { field: courses.level, type: 'exact' as const },
      status: { field: courses.status, type: 'exact' as const },
      churchId: { field: courses.churchId, type: 'exact' as const },
    };

    const sortConfig = {
      title: courses.title,
      createdAt: courses.createdAt,
      updatedAt: courses.updatedAt,
    };

    const defaultSort = { field: courses.createdAt, direction: 'desc' as const };

    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    // Use LEFT JOINs with GROUP BY to compute accurate counts and avoid subquery type coercion issues
    let query = db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        level: courses.level,
        status: courses.status,
        createdAt: sql`DATE_FORMAT(${courses.createdAt}, '%d/%m/%Y %H:%i:%s')`.as('createdAt'),
        updatedAt: sql`DATE_FORMAT(${courses.updatedAt}, '%d/%m/%Y %H:%i:%s')`.as('updatedAt'),
        lessonsCount: sql`COUNT(DISTINCT ${courseLessons}.id)`.as('lessonsCount'),
        enrollmentsCount: sql`COUNT(DISTINCT ${courseEnrollments}.id)`.as('enrollmentsCount'),
      })
      .from(this.table)
      .leftJoin(courseLessons, eq(courseLessons.courseId, courses.id))
      .leftJoin(courseEnrollments, eq(courseEnrollments.courseId, courses.id))
      .groupBy(
        courses.id,
        courses.title,
        courses.description,
        courses.level,
        courses.status,
        courses.createdAt,
        courses.updatedAt,
      );

    if (criteria.where) query = (query as any).where(criteria.where);
    if (criteria.orderBy && criteria.orderBy.length > 0) query = (query as any).orderBy(...criteria.orderBy);

    const data = await (query as any).limit(criteria.limit).offset(criteria.offset);
    const total = await getTotalCount(db, this.table, criteria.where);

    return { data, total, page, perPage };
  }

  async getCourseWithLessons(courseId: number) {
    const [course] = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);
    if (!course) return null;
    const lessons = await db.select().from(courseLessons).where(eq(courseLessons.courseId, courseId)).orderBy(courseLessons.order);
    return { course, lessons };
  }

  async addLesson(courseId: number, data: NewCourseLesson) {
    const [newId] = await db.insert(courseLessons).values({ ...data, courseId } as any).$returningId();
    return { ...data, id: newId.id, courseId };
  }

  async enrollMember(courseId: number, memberId: number) {
    const exists = await db.select({ id: courseEnrollments.id }).from(courseEnrollments)
      .where(and(eq(courseEnrollments.courseId, courseId), eq(courseEnrollments.memberId, memberId))).limit(1);
    if (exists.length > 0) return exists[0];

    const [newId] = await db.insert(courseEnrollments).values({
      courseId,
      memberId,
      enrolledAt: sql`CURDATE()` as any,
      status: 'activo' as any,
      progress: '0.00' as any,
    }).$returningId();

    return { id: newId.id, courseId, memberId };
  }

  async toggleLessonCompletion(enrollmentId: number, lessonId: number, completed: boolean) {
    const existing = await db.select({ id: lessonProgress.id }).from(lessonProgress)
      .where(and(eq(lessonProgress.enrollmentId, enrollmentId), eq(lessonProgress.lessonId, lessonId))).limit(1);

    if (existing.length === 0) {
      await db.insert(lessonProgress).values({
        enrollmentId,
        lessonId,
        completed,
        completedAt: completed ? sql`CURDATE()` as any : null,
      } as any);
    } else {
      await db.update(lessonProgress)
        .set({
          completed,
          completedAt: completed ? sql`CURDATE()` as any : null,
        } as any)
        .where(eq(lessonProgress.id, existing[0].id));
    }

    await this.recalculateEnrollmentProgress(enrollmentId);
  }

  private async recalculateEnrollmentProgress(enrollmentId: number) {
    // Get enrollment and course
    const [enroll] = await db.select({ id: courseEnrollments.id, courseId: courseEnrollments.courseId })
      .from(courseEnrollments)
      .where(eq(courseEnrollments.id, enrollmentId))
      .limit(1);
    if (!enroll) return;

    const totalLessonsRes = await db.select({ c: count() }).from(courseLessons).where(eq(courseLessons.courseId, enroll.courseId));
    const totalLessons = Number(totalLessonsRes[0]?.c || 0);

    if (totalLessons === 0) {
      await db.update(courseEnrollments).set({ progress: '0.00' as any }).where(eq(courseEnrollments.id, enrollmentId));
      return;
    }

    const completedRes = await db.select({ c: count() }).from(lessonProgress)
      .where(and(eq(lessonProgress.enrollmentId, enrollmentId), eq(lessonProgress.completed, true)));
    const completed = Number(completedRes[0]?.c || 0);

    const percentage = (completed / totalLessons) * 100;
    const progressStr = percentage.toFixed(2);

    await db.update(courseEnrollments).set({ progress: progressStr as any }).where(eq(courseEnrollments.id, enrollmentId));

    if (percentage >= 100) {
      await db.update(courseEnrollments).set({ status: 'completado' as any, completedAt: sql`CURDATE()` as any })
        .where(eq(courseEnrollments.id, enrollmentId));
    }
  }

  async getMemberProgressForCourse(courseId: number, memberId: number) {
    const enroll = await db.select().from(courseEnrollments)
      .where(and(eq(courseEnrollments.courseId, courseId), eq(courseEnrollments.memberId, memberId))).limit(1);
    if (enroll.length === 0) return null;

    const lessons = await db.select({ id: courseLessons.id, title: courseLessons.title, order: courseLessons.order })
      .from(courseLessons)
      .where(eq(courseLessons.courseId, courseId))
      .orderBy(courseLessons.order);

    const progress = await db.select({ lessonId: lessonProgress.lessonId, completed: lessonProgress.completed })
      .from(lessonProgress)
      .where(eq(lessonProgress.enrollmentId, enroll[0].id));

    const completedMap = new Map(progress.map(p => [p.lessonId, p.completed] as [number, boolean]));
    const lessonsWithProgress = lessons.map(l => ({ ...l, completed: completedMap.get(l.id) || false }));

    return {
      enrollment: enroll[0],
      lessons: lessonsWithProgress,
    }
  }

  async getEnrollmentsWithMembers(courseId: number) {
    const list = await db.select({
      enrollmentId: courseEnrollments.id,
      memberId: courseEnrollments.memberId,
      status: courseEnrollments.status,
      progress: courseEnrollments.progress,
      firstName: members.firstName,
      lastName: members.lastName,
      email: members.email,
    })
      .from(courseEnrollments)
      .leftJoin(members, eq(courseEnrollments.memberId, members.id))
      .where(eq(courseEnrollments.courseId, courseId))
      .orderBy(desc(courseEnrollments.id));

    return list.map((r: any) => ({
      enrollmentId: r.enrollmentId,
      memberId: r.memberId,
      status: r.status,
      progress: String(r.progress ?? '0.00'),
      firstName: r.firstName,
      lastName: r.lastName,
      email: r.email,
    }));
  }
}

export const CourseRepository = new CourseRepositoryClass();
