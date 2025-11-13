import { type NextRequest, NextResponse } from "next/server"
import { NotificationsService } from "@/services/notificationsService"
import { notificationSchema } from "@/lib/validations"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/notifications/[id]
 * Obtiene una notificación específica por ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "NOTIFICATIONS")
  if (!auth.ok) return auth.response

  try {
    const {id} = await params;
    const notificationId = parseInt(id)
    if (isNaN(notificationId)) {
      return NextResponse.json({
        error: "ID de notificación inválido"
      }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const notification = await NotificationsService.show(notificationId)

    if (!notification) {
      return NextResponse.json({
        error: "Notificación no encontrada"
      }, { status: HTTP_STATUS.NOT_FOUND })
    }

    return NextResponse.json({
      data: notification
    }, { status: HTTP_STATUS.OK })

  } catch (error) {
    console.error("Error fetching notification:", error)
    return NextResponse.json({
      error: "Error al obtener notificación",
      details: error instanceof Error ? error.message : "Error desconocido"
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

/**
 * PUT /api/notifications/[id]
 * Actualiza una notificación existente
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "NOTIFICATIONS")
  if (!auth.ok) return auth.response

  try {
    const {id} = await params;
    const notificationId = parseInt(id)
    if (isNaN(notificationId)) {
      return NextResponse.json({
        error: "ID de notificación inválido"
      }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const body = await request.json()
    const userId = (auth as any).userId

    // Validar datos de entrada (parcial para actualización)
    const validation = notificationSchema.partial().safeParse(body)
    if (!validation.success) {
      return NextResponse.json({
        error: "Datos inválidos",
        details: validation.error.errors
      }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    // Verificar que la notificación existe
    const existingNotification = await NotificationsService.getById(notificationId)

    if (!existingNotification) {
      return NextResponse.json({
        error: "Notificación no encontrada"
      }, { status: HTTP_STATUS.NOT_FOUND })
    }

    const notificationData = validation.data

    // Actualizar notificación
    const updatedNotification = await NotificationsService.update(notificationId, {
      ...notificationData,
      updatedBy: userId
    })

    // Si se cambió a enviar ahora, procesar envío
    if (notificationData.sendNow && !existingNotification.sendNow) {
      let recipients: any = []

      switch (notificationData.recipients || existingNotification.recipients) {
        case "todos":
          recipients = await NotificationsService.getAllActiveUsers()
          break
        case "lideres":
          recipients = await NotificationsService.getLeaderUsers()
          break
        case "administradores":
          recipients = await NotificationsService.getAdminUsers()
          break
        default:
          // Si es un equipo específico
          const recipientValue = notificationData.recipients || existingNotification.recipients
          if (recipientValue.startsWith("team_")) {
            const teamId = parseInt(recipientValue.replace("team_", ""))
            recipients = await NotificationsService.getTeamMembers(teamId)
          }
          break
      }

      if (recipients.length > 0) {
        await NotificationsService.sendToRecipients(notificationId, recipients, {
          title: notificationData.title || existingNotification.title,
          message: notificationData.message || existingNotification.message,
          type: notificationData.type || existingNotification.type,
          priority: notificationData.priority || existingNotification.priority
        })
      }
    }

    return NextResponse.json({
      data: updatedNotification
    }, { status: HTTP_STATUS.OK })

  } catch (error) {
    console.error("Error updating notification:", error)
    return NextResponse.json({
      error: "Error al actualizar notificación",
      details: error instanceof Error ? error.message : "Error desconocido"
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

/**
 * DELETE /api/notifications/[id]
 * Elimina una notificación
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "NOTIFICATIONS")
  if (!auth.ok) return auth.response

  try {
    const {id} = await params;
    const notificationId = parseInt(id)
    if (isNaN(notificationId)) {
      return NextResponse.json({
        error: "ID de notificación inválido"
      }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const userId = (auth as any).userId

    // Verificar que la notificación existe
    const existingNotification = await NotificationsService.getById(notificationId)

    if (!existingNotification) {
      return NextResponse.json({
        error: "Notificación no encontrada"
      }, { status: HTTP_STATUS.NOT_FOUND })
    }

    // Eliminar notificación
    await NotificationsService.destroy(notificationId, {
      request,
      userId
    })

    return NextResponse.json({
      message: "Notificación eliminada exitosamente"
    }, { status: HTTP_STATUS.OK })

  } catch (error) {
    console.error("Error deleting notification:", error)
    return NextResponse.json({
      error: "Error al eliminar notificación",
      details: error instanceof Error ? error.message : "Error desconocido"
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}