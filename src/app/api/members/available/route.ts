import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS, getStatusMessage} from "@/lib/http-status"
import {MemberService} from "@/modules/members/services/memberService"

/**
 * @swagger
 * /api/members/available:
 *   get:
 *     summary: Get all available members for team assignment
 *     tags: [Members]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for member names
 *       - in: query
 *         name: teamId
 *         schema:
 *           type: integer
 *         description: Team ID to exclude current members
 *     responses:
 *       200:
 *         description: List of available members
 *       500:
 *         description: Internal server error
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || undefined
    const teamId = searchParams.get('teamId') ? parseInt(searchParams.get('teamId')!) : undefined

    const filters: Record<string, any> = {
      status: 'activo' // Solo miembros activos
    }
    
    if (search) filters.search = search

    // Obtener todos los miembros activos (sin paginación para el selector)
    const result = await MemberService.index(1, 1000, filters)

    // Si se proporciona teamId, filtrar miembros que ya están en el equipo
    let availableMembers = result.data
    
    if (teamId) {
      // Aquí podrías agregar lógica para filtrar miembros que ya están en el equipo
      // Por ahora devolvemos todos los miembros activos
    }

    // Formatear la respuesta para el selector
    const formattedMembers = availableMembers.map(member => ({
      id: member.id,
      firstName: member.firstName,
      lastName: member.lastName,
      fullName: `${member.firstName} ${member.lastName}`,
      email: member.email,
      phone: member.phone,
      spiritualLevel: member.spiritualLevel,
      position: member.position
    }))

    return NextResponse.json({
      data: formattedMembers,
      total: formattedMembers.length
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    console.error('Error fetching available members:', e)
    return NextResponse.json({
      error: "Error al obtener los miembros disponibles",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}