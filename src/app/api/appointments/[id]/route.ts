import {NextRequest, NextResponse} from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import {AppointmentsService as service} from "@/services/appointmentsService"
import {HTTP_STATUS} from "@/lib/http-status"
import {requireApiAccess} from "@/lib/permissionManager"

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "PASTORAL_AGENDA")
  if (!auth.ok) return auth.response

  try {
    const p = await params

    const id = Number(p.id)
    if (isNaN(id)) return NextResponse.json(
      {error: "ID inválido"}, {status: HTTP_STATUS.BAD_REQUEST}
    )

    const body = await request.json()
    const {status} = body || {}

    if (!id || !status) {
      return NextResponse.json({error: "ID o estado inválido"}, {status: HTTP_STATUS.BAD_REQUEST})
    }

    const updated = await service.update(id, {status})
    return NextResponse.json({data: updated}, {status: HTTP_STATUS.OK})
  } catch (e) {
    return handleApiError(e, "appointments/[id]")
  }
}
