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

    const teamId = searchParams.get('teamId')
      ? parseInt(searchParams.get('teamId')!)
      : undefined

    const includeDetails = searchParams.get('includeDetails') === 'true'

    // Validar parámetros
    if (isNaN(quarter) || quarter < 1 || quarter > 4) {
      return NextResponse.json({ error: 'Trimestre inválido (1-4)' }, { status: 400 })
    }

    if (isNaN(year) || year < 2024) {
      return NextResponse.json({ error: 'Año inválido' }, { status: 400 })
    }

    const stats = await AuditService.getAuditStatistics(quarter, year, teamId, includeDetails)
    return NextResponse.json(stats)

  } catch (error) {
    console.error('Error fetching audit statistics:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}





