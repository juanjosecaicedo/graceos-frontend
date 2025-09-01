// src/app/api/audits/pending/route.ts
import { NextRequest, NextResponse } from "next/server"
import { AuditService } from "@/services/auditService"
import { checkPermission, PERMISSIONS, getUserIdFromToken } from "@/lib/permissionManager"

export async function GET(request: NextRequest) {
  try {
    const userId = getUserIdFromToken(request)

    if (!await checkPermission(userId, PERMISSIONS.AUDITS.VIEW)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)

    const quarter = searchParams.get('quarter')
      ? parseInt(searchParams.get('quarter')!)
      : Math.ceil((new Date().getMonth() + 1) / 3)

    const year = searchParams.get('year')
      ? parseInt(searchParams.get('year')!)
      : new Date().getFullYear()

    // Si no tiene permisos globales, solo ver sus auditorías pendientes
    const hasViewAllPermission = await checkPermission(userId, PERMISSIONS.AUDITS.VIEW_ALL)
    const leaderId = hasViewAllPermission
      ? (searchParams.get('leaderId') ? parseInt(searchParams.get('leaderId')!) : undefined)
      : userId

    const pendingAudits = leaderId
      ? await AuditService.getPendingAuditsForLeader(leaderId, quarter, year)
      : []

    return NextResponse.json(pendingAudits)

  } catch (error) {
    console.error('Error fetching pending audits:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}