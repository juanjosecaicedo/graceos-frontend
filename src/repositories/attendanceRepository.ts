import {attendance, NewAttendance} from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";
import { and, eq } from "drizzle-orm";

class AttendanceRepositoryClass extends BaseRepository<typeof attendance, NewAttendance, any> {
  constructor() {
    super(attendance, attendance.id);
  }

  async existsFor(date: string | Date, memberId: number, target: { eventId?: number|null, serviceId?: number|null }) {
    const conditions = [
      eq(attendance.memberId, memberId),
      eq(attendance.attendanceDate, date as any),
    ] as any[];

    if (target.eventId) {
      conditions.push(eq(attendance.eventId, target.eventId));
    } else {
      conditions.push(eq(attendance.eventId, null as any));
    }

    if (target.serviceId) {
      conditions.push(eq(attendance.serviceId, target.serviceId));
    } else {
      conditions.push(eq(attendance.serviceId, null as any));
    }

    const result = await this.db.select({ id: attendance.id }).from(this.table).where(and(...conditions)).limit(1);
    return result.length > 0;
  }

  async getAll(
    page = 1,
    perPage = 10,
    filters: { date?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      date: { field: this.table.attendanceDate, type: 'exact' as const },
    };
    const sortConfig = {
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt,
      attendanceDate: this.table.attendanceDate,
    };
    const defaultSort = { field: this.table.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const AttendanceRepository = new AttendanceRepositoryClass();
