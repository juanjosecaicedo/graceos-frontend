import {NextRequest, NextResponse} from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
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
    return handleApiError(e, "pastoral-agenda")
  }
}