import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS, getStatusMessage} from "@/lib/http-status"
import {MemberService} from "@/services/memberService"
import {memberSchema} from "@/lib/validations"
import {parse} from "date-fns";
import {parseDate} from "@/lib/utils";
import {requireApiAccess} from "@/lib/permissionManager";

/**
 * @swagger
 * /api/members:
 *   get:
 *     summary: Get paginated list of members
 *     tags: [Members]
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
 *         description: Search term for member names
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [activo, inactivo, transferido]
 *         description: Filter by member status
 *     responses:
 *       200:
 *         description: Paginated list of members
 *       500:
 *         description: Internal server error
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '10')
    const search = searchParams.get('search') || undefined
    const status = searchParams.get('status') || undefined

    const filters: Record<string, any> = {}
    if (search) filters.search = search
    if (status) filters.status = status

    const { filters: scopedFilters } = await MemberService.withChurchScope(request, filters)

    const result = await MemberService.index(page, perPage, scopedFilters)

    return NextResponse.json(result, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    console.error('Error fetching members:', e)
    return NextResponse.json({
      error: "Error al obtener los miembros",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}

/**
 * @swagger
 * /api/members:
 *   post:
 *     summary: Create a new member
 *     tags: [Members]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - spiritualLevel
 *               - emergencyContact
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               spiritualLevel:
 *                 type: string
 *                 enum: [new_believer, growing, mature, leader]
 *               emergencyContact:
 *                 type: string
 *     responses:
 *       201:
 *         description: Member created successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Internal server error
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()

    // Validate the request body
    const validationResult = memberSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json({
        error: "Datos de entrada inválidos",
        details: validationResult.error.errors
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    const memberData = validationResult.data

    // Convert date strings to Date objects if they exist
    const processedData = {
      ...memberData,
      birthDate: memberData.birthDate ? parseDate(memberData.birthDate) : null,
      membershipDate: memberData.membershipDate ? parseDate(memberData.membershipDate) : new Date(),
      baptismDate: memberData.baptismDate ? parseDate(memberData.baptismDate) : null,
      hireDate: memberData.hireDate ? parseDate(memberData.hireDate) : null,
    }

    const newMember = await MemberService.store(processedData, {request, userId: (auth as any).userId})

    return NextResponse.json({
      message: "Miembro creado exitosamente",
      data: newMember
    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    })
  } catch (e) {
    console.error('Error creating member:', e)
    return NextResponse.json({
      error: "Error al crear el miembro",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}
