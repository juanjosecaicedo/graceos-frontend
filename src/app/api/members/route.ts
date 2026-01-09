import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS, getStatusMessage } from "@/lib/http-status"
import { MemberService } from "@/modules/members/services/memberService"
import { memberSchema } from "@/lib/validations"
import { parseDate } from "@/lib/utils";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '10')
    const search = searchParams.get('search') || undefined
    const status = searchParams.get('status') || undefined
    const churchId = searchParams.get('churchId') || undefined

    let filters: Record<string, any> = {}
    if (search) filters.search = search
    if (status) filters.status = status

    if (churchId && typeof churchId !== undefined) {
      filters.churchIds = [churchId]
    } else {
      const { filters: scopedFilters } = await MemberService.withChurchScope(request, filters)
      filters = scopedFilters
    }

    const result = await MemberService.index(page, perPage, filters)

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
        details: validationResult.error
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

    const newMember = await MemberService.store(processedData, { request, userId: (auth as any).userId })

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
