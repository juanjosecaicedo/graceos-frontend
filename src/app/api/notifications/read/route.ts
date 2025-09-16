import { NextRequest, NextResponse } from "next/server"
import { requireApiAccess } from "@/lib/permissionManager"
import { HTTP_STATUS } from "@/lib/http-status"
import { NotificationsService } from "@/services/notificationsService"

// POST /api/notifications/read
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "NOTIFICATIONS")
  if (!auth.ok) return auth.response

  try {
    const userId = (auth as any).userId
    const result = await NotificationsService.markAllAsRead(userId)

    return NextResponse.json({ success: true, ...result }, { status: HTTP_STATUS.OK })
  } catch (error) {
    console.error("Error marcando todas como leídas:", error)
    return NextResponse.json({
      error: "No se pudieron marcar todas como leídas"
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
