import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { pastoralAgendaQuerySchema, pastoralAppointmentSchema } from "@/lib/validations"
import { HTTP_STATUS } from "@/lib/http-status"
import { getCurrentUser } from "@/lib/server-auth"


export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = pastoralAgendaQuerySchema.safeParse(query)
    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const { page, perPage, search, type, status, priority, date } = result.data
    const filters: Record<string, any> = {}
    if (search) filters.search = search
    if (type) filters.type = type
    if (status) filters.status = status
    if (priority) filters.priority = priority
    if (date) filters.date = date

    return NextResponse.json({}, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "appointments")
  }

}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = pastoralAppointmentSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const user = await getCurrentUser()
    if (!user) {
      throw new Error("No hay usuario autenticado")
    }

    const formatedData = {
      ...result.data,
      status: result.data.status || "programada",
      isRecurring: result.data.isRecurring || false,
      sendReminder: result.data.sendReminder || false,
      privacy: result.data.privacy || "publica",
      color: result.data.color || "#2D9CDB",
    }


    // Envío de email se maneja en AppointmentsService.afterCreate
    return NextResponse.json({ data: {} }, { status: HTTP_STATUS.CREATED })
  } catch (e) {
    return handleApiError(e, "appointments")
  }
}
