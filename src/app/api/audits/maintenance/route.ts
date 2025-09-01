// src/app/api/audits/maintenance/route.ts
import { NextRequest, NextResponse } from "next/server"
import { AuditService } from "@/services/auditService"
import { checkPermission, PERMISSIONS, getUserIdFromToken } from "@/lib/permissionManager"

export async function POST(request: NextRequest) {
  try {
    const userId = getUserIdFromToken(request)

    // Solo admins pueden ejecutar mantenimiento
    if (!await checkPermission(userId, PERMISSIONS.AUDITS.VIEW_ALL)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { action } = await request.json()

    switch (action) {
      case 'mark_overdue':
        const overdueCount = await AuditService.markOverdueAudits()
        return NextResponse.json({
          message: `${overdueCount} auditorías marcadas como vencidas`,
          count: overdueCount
        })

      case 'send_reminders':
        const now = new Date()
        const quarter = Math.ceil((now.getMonth() + 1) / 3)
        const year = now.getFullYear()

        await AuditService.sendLeaderNotifications(quarter, year)
        return NextResponse.json({
          message: 'Recordatorios enviados exitosamente'
        })

      default:
        return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
    }

  } catch (error) {
    console.error('Error executing maintenance action:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}