import { NextRequest, NextResponse } from "next/server"
import { requireApiAccess } from "@/lib/permissionManager"
import { HTTP_STATUS } from "@/lib/http-status"
import { NotificationsService } from "@/services/notificationsService"

// POST /api/notifications/[id]/read
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "NOTIFICATIONS")
  if (!auth.ok) return auth.response

  try {
    const { id } = await params
    const notificationId = parseInt(id)
    if (isNaN(notificationId)) {
      return NextResponse.json({ error: "ID inválido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const userId = (auth as any).userId
    await NotificationsService.markAsRead(userId, notificationId)

    return NextResponse.json({ ok: true }, { status: HTTP_STATUS.OK })
  } catch (error) {
    console.error("Error marcando como leída:", error)
    return NextResponse.json({
      error: "No se pudo marcar como leída"
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
