import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"
import { AttendanceService as service } from "@/services/attendanceService"
import { eventQuerySchema } from "@/modules/events/validations";
import { db } from "@/drizzle/db";
import { attendance, events, services } from "@/drizzle/schema";
import { and, eq, sql } from "drizzle-orm";
import { attendanceSchema } from "@/lib/validations";
import { parseDate } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = eventQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const { page, perPage } = result.data
    const date = result.data.date ? result.data.date : undefined;

    // 1) Eventos: resumen por evento
    let eventsQuery = db.select({
      id: events.id,
      title: events.title,
      date: sql<Date>`DATE(${events.start})`,
      expectedAttendees: sql<number>`IFNULL(${events.expectedAttendees}, 0)`.as('expectedAttendees'),
      category: sql<string>`'Evento'`.as('category'),
      attendeesCount: sql<number>`COUNT(${attendance.id})`.as('attendeesCount'),
      percentage: sql<number>`CASE WHEN ${events.expectedAttendees} IS NULL OR ${events.expectedAttendees} = 0 THEN 0 ELSE ROUND((COUNT(${attendance.id}) / ${events.expectedAttendees}) * 100) END`.as('percentage')
    })
      .from(events)
      .leftJoin(attendance, eq(events.id, attendance.eventId))
      .groupBy(
        events.id,
        events.title,
        events.start,
        events.expectedAttendees
      ) as any;

    if (date) {
      eventsQuery = (eventsQuery as any).where(eq(sql<Date>`DATE(${events.start})`, date as any));
    }

    const eventsData = await eventsQuery;

    // 2) Servicios: resumen por servicio y fecha de asistencia
    let servicesQuery = db.select({
      id: services.id,
      title: services.name,
      date: attendance.attendanceDate,
      expectedAttendees: sql<number>`IFNULL(${services.expectedAttendees}, 0)`.as('expectedAttendees'),
      category: sql<string>`'Servicio'`.as('category'),
      attendeesCount: sql<number>`COUNT(${attendance.id})`.as('attendeesCount'),
      percentage: sql<number>`CASE WHEN ${services.expectedAttendees} IS NULL OR ${services.expectedAttendees} = 0 THEN 0 ELSE ROUND((COUNT(${attendance.id}) / ${services.expectedAttendees}) * 100) END`.as('percentage')
    })
      .from(attendance)
      .innerJoin(services, eq(attendance.serviceId, services.id))
      .where(and(
        sql`1 = 1`,
        ...(date ? [eq(attendance.attendanceDate, date as any)] : [])
      ))
      .groupBy(
        services.id,
        services.name,
        services.expectedAttendees,
        attendance.attendanceDate
      ) as any;

    const servicesData = await servicesQuery;

    const combined = [...eventsData, ...servicesData].sort((a: any, b: any) => {
      const da = new Date(a.date as any).getTime();
      const dbb = new Date(b.date as any).getTime();
      return dbb - da;
    });

    const total = combined.length;
    const start = ((page || 1) - 1) * (perPage || 10);
    const end = start + (perPage || 10);
    const paginated = combined.slice(start, end);

    return NextResponse.json({
      data: paginated,
      total,
      page: page || 1,
      perPage: perPage || 10
    }, {
      status: HTTP_STATUS.OK
    })

  } catch (e) {
    return handleApiError(e, "attendance")
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = attendanceSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({
        error: "Datos inválidos",
        details: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const date = parseDate(result.data.date)
    const isEvent = !!result.data.eventId && result.data.eventId !== ""
    const isService = !!result.data.serviceId && result.data.serviceId !== ""

    for (const memberId of result.data.attendees) {
      await service.store({
        attendanceDate: date,
        eventId: isEvent ? parseInt(result.data.eventId!) : undefined,
        serviceId: isService ? parseInt(result.data.serviceId!) : undefined,
        memberId: parseInt(memberId),
        status: 'present',
      } as any)
    }

    return NextResponse.json({ message: "Asistencia registrada" }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "attendance")
  }
}
