import { attendance, NewAttendance, events, services } from "@/drizzle/schema";
import { AttendanceRepository } from "@/repositories/attendanceRepository";
import { BaseService } from "@/services/baseService";
import { db } from "@/drizzle/db";
import { sql } from "drizzle-orm";
import { EventRepository } from "@/modules/events/repositories/eventRepository";

class AttendanceServiceClass extends BaseService<typeof AttendanceRepository, NewAttendance, any> {
  constructor() {
    super(AttendanceRepository);
  }

  protected getFilterConfig() {
    return {
      date: { field: attendance.attendanceDate, type: 'exact' as const },
      eventId: { field: attendance.eventId, type: 'exact' as const },
      serviceId: { field: attendance.serviceId, type: 'exact' as const },
    };
  }

  protected getSortConfig() {
    return {
      createdAt: attendance.createdAt,
      updatedAt: attendance.updatedAt,
      attendanceDate: attendance.attendanceDate,
    };
  }

  protected getDefaultSort() {
    return { field: attendance.createdAt, direction: 'desc' as const };
  }

  protected async beforeCreate(data: NewAttendance): Promise<NewAttendance> {
    const target = {
      eventId: data.eventId ?? null,
      serviceId: data.serviceId ?? null,
    };

    if (!target.eventId && !target.serviceId) {
      throw new Error("Debe seleccionar un evento o un servicio");
    }

    // Normalize date to yyyy-MM-dd string if Date passed
    const date = typeof data.attendanceDate === 'string' ? data.attendanceDate : (data.attendanceDate as Date);

    const exists = await this.repository.existsFor(date, data.memberId as any, target);
    if (exists) {
      throw new Error('Ya existe un registro con esos datos');
    }

    return data;
  }

  public async getStatistics(churchIds: number[] | undefined) {
    // ✅ CORRECCIÓN: Validar array vacío y usar sql.join para construir IN correctamente
    const churchCondition = !churchIds || churchIds.length === 0
      ? sql`1=1`
      : sql`((${attendance.eventId} IS NOT NULL AND ${events.churchId} IN (${sql.join(churchIds.map(id => sql`${id}`), sql`, `)}))
                OR (${attendance.serviceId} IS NOT NULL AND ${services.churchId} IN (${sql.join(churchIds.map(id => sql`${id}`), sql`, `)})))`;

    // Current month average attendance per session (event or service-date)
    const [currentMonth] = await db.select({
      average: sql`CASE WHEN COUNT(DISTINCT CONCAT(COALESCE(${attendance.eventId}, -1), '-', COALESCE(${attendance.serviceId}, -1), '-', ${attendance.attendanceDate})) = 0
      THEN 0
      ELSE ROUND(COUNT(*) / COUNT(DISTINCT CONCAT(COALESCE(${attendance.eventId}, -1), '-', COALESCE(${attendance.serviceId}, -1), '-', ${attendance.attendanceDate})), 2) END`.as('average')
    })
      .from(attendance)
      .leftJoin(events, sql`${attendance.eventId} = ${events.id}`)
      .leftJoin(services, sql`${attendance.serviceId} = ${services.id}`)
      .where(sql`MONTH(${attendance.attendanceDate}) = MONTH(CURDATE()) AND YEAR(${attendance.attendanceDate}) = YEAR(CURDATE()) AND ${churchCondition}`);

    // Previous month
    const [previousMonth] = await db.select({
      average: sql`CASE WHEN COUNT(DISTINCT CONCAT(COALESCE(${attendance.eventId}, -1), '-', COALESCE(${attendance.serviceId}, -1), '-', ${attendance.attendanceDate})) = 0
      THEN 0
      ELSE ROUND(COUNT(*) / COUNT(DISTINCT CONCAT(COALESCE(${attendance.eventId}, -1), '-', COALESCE(${attendance.serviceId}, -1), '-', ${attendance.attendanceDate})), 2) END`.as('average')
    })
      .from(attendance)
      .leftJoin(events, sql`${attendance.eventId} = ${events.id}`)
      .leftJoin(services, sql`${attendance.serviceId} = ${services.id}`)
      .where(sql`MONTH(${attendance.attendanceDate}) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
      AND YEAR(${attendance.attendanceDate}) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
      AND ${churchCondition}`);

    // Overall average
    const [overall] = await db.select({
      average: sql`CASE WHEN COUNT(DISTINCT CONCAT(COALESCE(${attendance.eventId}, -1), '-', COALESCE(${attendance.serviceId}, -1), '-', ${attendance.attendanceDate})) = 0
      THEN 0
      ELSE ROUND(COUNT(*) / COUNT(DISTINCT CONCAT(COALESCE(${attendance.eventId}, -1), '-', COALESCE(${attendance.serviceId}, -1), '-', ${attendance.attendanceDate})), 2) END`.as('average')
    })
      .from(attendance)
      .leftJoin(events, sql`${attendance.eventId} = ${events.id}`)
      .leftJoin(services, sql`${attendance.serviceId} = ${services.id}`)
      .where(sql`${churchCondition}`);

    const currentAvg = Number(currentMonth?.average || 0);
    const prevAvg = Number(previousMonth?.average || 0);
    const overallAvg = Number(overall?.average || 0);

    let growthPercentage = 0;
    if (prevAvg === 0) {
      growthPercentage = currentAvg > 0 ? 100 : 0;
    } else {
      growthPercentage = ((currentAvg - prevAvg) / prevAvg) * 100;
    }

    // Keep using EventRepository for event counters and active members (as before)
    const now = new Date();
    const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const eventsByMonth = await EventRepository.getEventsByMonth(startOfCurrentMonth, endOfCurrentMonth);
    const eventsByDateRange = await EventRepository.getEventsByDateRange(startOfCurrentMonth, endOfCurrentMonth);
    const activeMembers = await EventRepository.getActiveMembers();

    const weeklyAttendanceStats = await this.getWeeklyAttendanceStats(churchIds)

    return {
      eventsByMonth,
      eventsByDateRange,
      activeMembers,
      currentMonthAverageAttendance: currentAvg,
      previousMonthAverageAttendance: prevAvg,
      overallAverageAttendance: overallAvg,
      growthPercentage: Math.round(growthPercentage * 10) / 10,
      weeklyAttendanceStats,
    };
  }

  public async getWeeklyAttendanceStats(churchIds: number[] | undefined) {
    // ✅ CORRECCIÓN: Misma validación para arrays vacíos
    const churchCondition = !churchIds || churchIds.length === 0
      ? sql`1=1`
      : sql`((${attendance.eventId} IS NOT NULL AND ${events.churchId} IN (${sql.join(churchIds.map(id => sql`${id}`), sql`, `)}))
                OR (${attendance.serviceId} IS NOT NULL AND ${services.churchId} IN (${sql.join(churchIds.map(id => sql`${id}`), sql`, `)})))`;

    // Consulta para obtener asistencia promedio por día de la semana
    const weeklyStats = await db.select({
      dayOfWeek: sql`DAYOFWEEK(${attendance.attendanceDate})`.as('dayOfWeek'),
      totalAttendance: sql`COUNT(*)`.as('totalAttendance'),
      uniqueSessions: sql`COUNT(DISTINCT CONCAT(COALESCE(${attendance.eventId}, -1), '-', COALESCE(${attendance.serviceId}, -1), '-', ${attendance.attendanceDate}))`.as('uniqueSessions'),
      averageAttendance: sql`CASE WHEN COUNT(DISTINCT CONCAT(COALESCE(${attendance.eventId}, -1), '-', COALESCE(${attendance.serviceId}, -1), '-', ${attendance.attendanceDate})) = 0
      THEN 0
      ELSE ROUND(COUNT(*) / COUNT(DISTINCT CONCAT(COALESCE(${attendance.eventId}, -1), '-', COALESCE(${attendance.serviceId}, -1), '-', ${attendance.attendanceDate})), 0) END`.as('averageAttendance')
    })
      .from(attendance)
      .leftJoin(events, sql`${attendance.eventId} = ${events.id}`)
      .leftJoin(services, sql`${attendance.serviceId} = ${services.id}`)
      .where(sql`${attendance.status} = 'present' AND ${churchCondition}`)
      .groupBy(sql`DAYOFWEEK(${attendance.attendanceDate})`)
      .orderBy(sql`DAYOFWEEK(${attendance.attendanceDate})`);

    // Mapeo de días de la semana (MySQL DAYOFWEEK: 1=Domingo, 2=Lunes, etc.)
    const dayNames: { [key: number]: string } = {
      1: 'Domingo',    // Sunday
      2: 'Lunes',      // Monday
      3: 'Martes',     // Tuesday
      4: 'Miércoles',  // Wednesday
      5: 'Jueves',     // Thursday
      6: 'Viernes',    // Friday
      7: 'Sábado'      // Saturday
    };

    // Crear el resultado en el formato requerido
    const result = weeklyStats.map(stat => ({
      service: dayNames[Number(stat.dayOfWeek)],
      attendees: Number(stat.averageAttendance)
    }));

    // Si quieres asegurar que siempre aparezcan ciertos días (incluso con 0), puedes hacer:
    const guaranteedDays = [1, 2, 3, 4, 5, 6, 7]; // Todos los días
    const completeResult = guaranteedDays.map(dayNum => {
      const existing = result.find(r => dayNames[dayNum] === r.service);
      return existing || {
        service: dayNames[dayNum],
        attendees: 0
      };
    });

    return completeResult;
  }

}

export const AttendanceService = new AttendanceServiceClass();