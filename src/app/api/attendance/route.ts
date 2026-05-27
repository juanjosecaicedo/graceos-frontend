import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"
import { eventQuerySchema } from "@/modules/events/validations";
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

    return NextResponse.json({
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

    return NextResponse.json({ message: "Asistencia registrada" }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "attendance")
  }
}
