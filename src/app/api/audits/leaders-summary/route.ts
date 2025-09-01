// src/app/api/audits/leaders-summary/route.ts
import { NextRequest, NextResponse } from "next/server"
import { AuditService } from "@/services/auditService"
import { checkPermission, PERMISSIONS, getUserIdFromToken } from "@/lib/permissionManager"

export async function GET(request: NextRequest) {
  try {
    const userId = getUserIdFromToken(request)

    // Solo admins pueden ver resumen de todos los líderes
    if (!await checkPermission(userId, PERMISSIONS.AUDITS.VIEW_ALL)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)

    const quarter = searchParams.get('quarter')
      ? parseInt(searchParams.get('quarter')!)
      : Math.ceil((new Date().getMonth() + 1) / 3)

    const year = searchParams.get('year')
      ? parseInt(searchParams.get('year')!)
      : new Date().getFullYear()

    const leadersSummary = await AuditService.getLeaderAuditSummary(quarter, year)
    return NextResponse.json(leadersSummary)

  } catch (error) {
    console.error('Error fetching leaders summary:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}