// repositories/exports/coursesExportRepository.ts
import { BaseExportRepository } from '@/repositories/exports/baseExportRepository';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { courses, courseEnrollments } from '@/drizzle/schema/courses';
import { members, churches } from '@/drizzle/schema';
import { db } from '@/drizzle/db';
import { sql, and, eq } from 'drizzle-orm';

export class CoursesExportRepository extends BaseExportRepository {
  protected table = courses;
  protected joins = [];

  async getExportData(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter,
    customFields?: string[],
    limit?: number,
    offset?: number
  ): Promise<any[]> {
    const selectObject = this.buildSelectObject(entityConfig, customFields);

    if (selectObject.churchName) {
      selectObject.churchName = churches.name;
    }
    if (selectObject.enrolledMemberName) {
      selectObject.enrolledMemberName = sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as("enrolledMemberName");
    }
    if (selectObject.enrollmentStatus) {
      selectObject.enrollmentStatus = courseEnrollments.status;
    }
    if (selectObject.progress) {
      selectObject.progress = courseEnrollments.progress;
    }

    let query = db.select(selectObject).from(this.table)
      .leftJoin(churches, eq(courses.churchId, churches.id))
      .leftJoin(courseEnrollments, eq(courses.id, courseEnrollments.courseId))
      .leftJoin(members, eq(courseEnrollments.memberId, members.id));

    const conditions = this.buildWhereConditions(entityConfig, filters, dateRange);
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(courses.title) as any;

    if (limit !== undefined) {
      query = query.limit(limit) as any;
    }
    if (offset !== undefined) {
      query = query.offset(offset) as any;
    }

    return await query;
  }

  protected getDbField(key: string): any {
    const fieldMap: Record<string, any> = {
      id: courses.id,
      title: courses.title,
      description: courses.description,
      level: courses.level,
      status: courses.status,
      createdAt: courses.createdAt,
      churchName: churches.name,
      enrolledMemberName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`,
      enrollmentStatus: courseEnrollments.status,
      progress: courseEnrollments.progress,
      search: courses.title
    };

    return fieldMap[key];
  }
}
