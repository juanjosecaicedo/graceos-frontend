import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS, getStatusMessage} from "@/lib/http-status"
import {TeamService} from "@/services/teamService"
import {updateTeamSchema} from "@/lib/validations"
import {requireApiAccess} from "@/lib/permissionManager";

/**
 * @swagger
 * /api/teams/{id}:
 *   get:
 *     summary: Get a team by ID
 *     tags: [Teams]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Team ID
 *     responses:
 *       200:
 *         description: Team found
 *       404:
 *         description: Team not found
 *       500:
 *         description: Internal server error
 */
export async function GET(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "TEAMS");
  if (!auth.ok) return auth.response;

  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    const team = await TeamService.show(id)
    
    if (!team || team.length === 0) {
      return NextResponse.json({
        error: "Equipo no encontrado"
      }, {
        status: HTTP_STATUS.NOT_FOUND,
        statusText: getStatusMessage(HTTP_STATUS.NOT_FOUND)
      })
    }

    return NextResponse.json({
      data: team[0]
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    console.error('Error fetching team:', e)
    return NextResponse.json({
      error: "Error al obtener el equipo",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}

/**
 * @swagger
 * /api/teams/{id}:
 *   put:
 *     summary: Update a team by ID
 *     tags: [Teams]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Team ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               leaderId:
 *                 type: integer
 *               category:
 *                 type: string
 *               maxMembers:
 *                 type: integer
 *               isActive:
 *                 type: boolean
 *               apkDownloadUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Team updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Team not found
 *       500:
 *         description: Internal server error
 */
export async function PUT(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "TEAMS");
  if (!auth.ok) return auth.response;

  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    // Check if team exists
    const existingTeam = await TeamService.show(id)
    if (!existingTeam || existingTeam.length === 0) {
      return NextResponse.json({
        error: "Equipo no encontrado"
      }, {
        status: HTTP_STATUS.NOT_FOUND,
        statusText: getStatusMessage(HTTP_STATUS.NOT_FOUND)
      })
    }

    const body = await request.json()
    
    // Validate the request body
    const validationResult = updateTeamSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json({
        error: "Datos de entrada inválidos",
        details: validationResult.error.errors
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    const teamData = validationResult.data
    const updatedTeam = await TeamService.update(id, teamData, {request, userId: (auth as any).userId})

    return NextResponse.json({
      message: "Equipo actualizado exitosamente",
      data: updatedTeam
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    console.error('Error updating team:', e)
    return NextResponse.json({
      error: "Error al actualizar el equipo",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}

/**
 * @swagger
 * /api/teams/{id}:
 *   delete:
 *     summary: Delete a team by ID
 *     tags: [Teams]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Team ID
 *     responses:
 *       200:
 *         description: Team deleted successfully
 *       404:
 *         description: Team not found
 *       500:
 *         description: Internal server error
 */
export async function DELETE(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "TEAMS");
  if (!auth.ok) return auth.response;

  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    // Check if team exists
    const existingTeam = await TeamService.show(id)
    if (!existingTeam || existingTeam.length === 0) {
      return NextResponse.json({
        error: "Equipo no encontrado"
      }, {
        status: HTTP_STATUS.NOT_FOUND,
        statusText: getStatusMessage(HTTP_STATUS.NOT_FOUND)
      })
    }

    await TeamService.destroy(id, {request, userId: (auth as any).userId})

    return NextResponse.json({
      message: "Equipo eliminado exitosamente"
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    console.error('Error deleting team:', e)
    return NextResponse.json({
      error: "Error al eliminar el equipo",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}