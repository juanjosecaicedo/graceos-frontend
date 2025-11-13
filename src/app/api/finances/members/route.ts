import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS} from "@/lib/http-status";
import {MemberService as service} from "@/modules/members/services/memberService"

export async function GET(request: NextRequest) {
  try {
    const data = await service.getMembersForField()
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error al obtener los miembros",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}