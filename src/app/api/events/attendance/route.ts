import {type NextRequest, NextResponse} from "next/server"
import {HTTP_STATUS} from "@/lib/http-status"
import {EventService} from "@/services/eventService"
import {EventAttendanceService as service} from "@/services/eventAttendanceService"
import {attendanceSchema, eventQuerySchema} from "@/lib/validations";
import {parseDate} from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const {searchParams} = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = eventQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, title} = result.data
    const date = result.data.date ?  result.data.date : undefined;


    const data = await EventService.getAttendanceSummary(page, perPage, {search, title, date})

    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    })

  } catch (e) {
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body =  await request.json()
    const result = attendanceSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({
        error: "Error validando los datos del formulario de asistencia.",
        details: result.error.format()
      })
    }

    const date = parseDate(result.data.date)
    const errors: Record<string, string>[] = []


    for (const i in result.data.attendees) {
     try {
        await service.store({
          date,
          eventId: parseInt(result.data.eventId),
          memberId: parseInt(result.data.attendees[i]),
        })
      } catch (e) {
        errors.push({
          error: e instanceof Error ? e.message : 'Error desconocido',
        })
      }
    }


    return NextResponse.json({
      data: {
        errors: errors.length > 0 ? errors : undefined,
      }
    })
  } catch (e) {

  }
}