import { type NextRequest, NextResponse } from "next/server"
import { NotificationsService } from "@/services/notificationsService"
import { notificationSchema } from "@/lib/validations"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/notifications
 * Obtiene notificaciones con filtros y paginación
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "NOTIFICATIONS")
  if (!auth.ok) return auth.response

  try {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get("page") || "1")
    const perPage = parseInt(url.searchParams.get("perPage") || "10")
    const search = url.searchParams.get("search") || ""
    const type = url.searchParams.get("type") || "all"
    const status = url.searchParams.get("status") || "all"
    const userId = (auth as any).userId

    const result = await NotificationsService.indexWithUser(page, perPage, {
      where: NotificationsService.buildWhereClause({ search, type, status }),
      orderBy: [{ column: "createdAt", direction: "desc" }]
    }, userId)

    // Agregar estadísticas
    const stats = await NotificationsService.getStats(userId)

    return NextResponse.json({
      ...result,
      stats
    }, { status: HTTP_STATUS.OK })

  } catch (error) {
    console.error("Error fetching notifications:", error)
    return NextResponse.json({
      error: "Error al obtener notificaciones",
      details: error instanceof Error ? error.message : "Error desconocido"
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

/**
 * POST /api/notifications
 * Crea y envía una nueva notificación
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "NOTIFICATIONS")
  if (!auth.ok) return auth.response

  try {
    const userId = (auth as any).userId
    const churchIds = await NotificationsService.getChurchIds(request)

    const body = await request.json()

    // Validar datos de entrada
    const validation = notificationSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json({
        error: "Datos inválidos",
        details: validation.error
      }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const notificationData = validation.data

    // Crear notificación en base de datos
    const notification = await NotificationsService.store({
      ...notificationData,
      createdBy: userId
    })

    // Procesar envío según el tipo de destinatarios
    let recipients: any = []
    let recipientCount = 0

    switch (notificationData.recipients) {
      case "todos":
        recipients = await NotificationsService.getAllActiveUsers(churchIds)
        break
      case "lideres":
        recipients = await NotificationsService.getLeaderUsers(churchIds)
        break
      case "administradores":
        recipients = await NotificationsService.getAdminUsers(churchIds)
        break
      default:
        // Si es un equipo específico
        if (notificationData.recipients.startsWith("team_")) {
          const teamId = parseInt(notificationData.recipients.replace("team_", ""))
          recipients = await NotificationsService.getTeamMembers(teamId, churchIds)
        }
        break
    }

    recipientCount = recipients.length

    // Si sendNow es true, enviar inmediatamente
    if (notificationData.sendNow && recipients.length > 0) {
      await NotificationsService.sendToRecipients(notification.id, recipients, {
        title: notificationData.title,
        message: notificationData.message,
        type: notificationData.type,
        priority: notificationData.priority
      })
    }

    return NextResponse.json({
      data: {
        ...notification,
        recipientCount,
        status: notificationData.sendNow ? "enviado" : "programado"
      }
    }, { status: HTTP_STATUS.CREATED })

  } catch (error) {
    console.error("Error creating notification:", error)
    return NextResponse.json({
      error: "Error al crear notificación",
      details: error instanceof Error ? error.message : "Error desconocido"
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}