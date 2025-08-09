import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS, getStatusMessage} from "@/lib/http-status"
import {MemberService} from "@/services/memberService"
import {memberPasswordSchema} from "@/lib/validations"
import bcrypt from "bcrypt";

export async function POST(request: NextRequest, {params}: { params: { id: string } }) {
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

    // Check if member exists
    const existingMember = await MemberService.show(id)
    if (!existingMember || existingMember.length === 0) {
      return NextResponse.json({
        error: "Miembro no encontrado"
      }, {
        status: HTTP_STATUS.NOT_FOUND,
        statusText: getStatusMessage(HTTP_STATUS.NOT_FOUND)
      })
    }

    const body = await request.json()

    const validationResult = memberPasswordSchema.safeParse(body)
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

    const processedData: any = {
      password: await bcrypt.hash(memberData.password, 10),
    }

    const updatedMember = await MemberService.update(id, processedData)

    return NextResponse.json({
      message: "Contraseña actualizada exitosamente",
      data: updatedMember
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error al actualizar el miembro",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}
