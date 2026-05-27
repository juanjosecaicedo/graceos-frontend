import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { pastoralAgendaQuerySchema, pastoralAppointmentSchema } from "@/lib/validations";
import { HTTP_STATUS } from "@/lib/http-status";


export async function GET(request: NextRequest) {


  try {
    const { searchParams } = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = pastoralAgendaQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const { page, perPage, search, type, status, priority, date } = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search
    if (type) filters.type = type
    if (status) filters.status = status
    if (priority) filters.priority = priority
    if (date) filters.date = date

    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "pastoral-agenda")
  }
}