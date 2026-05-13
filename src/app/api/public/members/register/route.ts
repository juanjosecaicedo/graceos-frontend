import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS, getStatusMessage } from "@/lib/http-status"
import { MemberService } from "@/modules/members/services/memberService"
import { memberSchema } from "@/lib/validations"
import { parseDate } from "@/lib/utils";

export async function POST(request: NextRequest) {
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
      status: 'activo', // Usually public registrations are active by default or set by church policy
    }

    // We don't pass context to store() to avoid auth checks in BaseService
    const newMember = await MemberService.store(processedData as any)

    return NextResponse.json({
      message: "Registro exitoso",
      data: newMember
    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    })
  } catch (e) {
    return handleApiError(e, "public/members/register")
  }
}
