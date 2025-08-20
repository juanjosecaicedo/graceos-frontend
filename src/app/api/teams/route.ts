import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS, getStatusMessage} from "@/lib/http-status"
import {TeamService} from "@/services/teamService"
import {teamSchema} from "@/lib/validations"
import {requireApiAccess} from "@/lib/permissionManager";

/**
 * @swagger
 * /api/teams:
 *   get:
 *     summary: Get paginated list of teams
 *     tags: [Teams]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: perPage
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for team names
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by team category
 *     responses:
 *       200:
 *         description: Paginated list of teams
 *       500:
 *         description: Internal server error
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "TEAMS");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '10')
    const search = searchParams.get('search') || undefined
    const category = searchParams.get('category') || undefined

    const filters: Record<string, any> = {}
    if (search) filters.search = search
    if (category) filters.category = category

    const result = await TeamService.index(page, perPage, filters)

    return NextResponse.json(result, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    console.error('Error fetching teams:', e)
    return NextResponse.json({
      error: "Error al obtener los equipos",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}

/**
 * @swagger
 * /api/teams:
 *   post:
 *     summary: Create a new team
 *     tags: [Teams]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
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
 *       201:
 *         description: Team created successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Internal server error
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "TEAMS");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()
    
    // Validate the request body
    const validationResult = teamSchema.safeParse(body)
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
    const newTeam = await TeamService.store(teamData, {request, userId: (auth as any).userId})

    return NextResponse.json({
      message: "Equipo creado exitosamente",
      data: newTeam
    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    })
  } catch (e) {
    console.error('Error creating team:', e)
    return NextResponse.json({
      error: "Error al crear el equipo",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}