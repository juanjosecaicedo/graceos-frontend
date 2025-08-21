import { type NextRequest, NextResponse } from "next/server"
import { NotificationsService as service } from "@/services/notificationsService"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/notifications/recipients
 * Obtiene las opciones de destinatarios disponibles para notificaciones
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "NOTIFICATIONS")
  if (!auth.ok) return auth.response

  try {
    const recipientOptions = await service.getRecipientOptions()
    return NextResponse.json(recipientOptions, {
      status: HTTP_STATUS.OK
    })

  } catch (error) {
    console.error("Error fetching recipient options:", error)
    return NextResponse.json({
      error: "Error al obtener opciones de destinatarios",
      details: error instanceof Error ? error.message : "Error desconocido"
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}