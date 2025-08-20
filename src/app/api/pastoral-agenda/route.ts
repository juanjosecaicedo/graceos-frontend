import {NextRequest, NextResponse} from "next/server";
import {PastoralAgendaService as service} from "@/services/pastoralAgendaService"
import {pastoralAgendaQuerySchema, pastoralAppointmentSchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";
import {parseDate} from "@/lib/utils";
import {getCurrentUser} from "@/lib/server-auth";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "PASTORAL_AGENDA");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = pastoralAgendaQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, type, status, priority, date} = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search
    if (type) filters.type = type
    if (status) filters.status = status
    if (priority) filters.priority = priority
    if (date) filters.date = date

    const data = await service.index(page, perPage, filters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "PASTORAL_AGENDA");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (body.date) {
      body.date = parseDate(body.date)
    }
    const result = pastoralAppointmentSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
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

    const appointment = await service.store(formatedData, {request, userId: (auth as any).userId})
    return NextResponse.json({
      data: appointment
    }, {
      status: HTTP_STATUS.CREATED
    });

  } catch (e) {
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}