import { NextRequest, NextResponse } from "next/server";
import { MemberService } from "@/modules/members/services/memberService";
import { requireApiAccess } from "@/lib/permissionManager";
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { memberStatsQuerySchema } from "@/modules/members/validations/memberFormValidation";
import { UserService } from "@/services/userService";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = memberStatsQuerySchema.safeParse(query);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    let churchIds = await UserService.getChurchIds(request, result.data)

    const data = await MemberService.getStatistics(churchIds)

    return NextResponse.json({ data }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });

  } catch (error) {
    return NextResponse.json({
      error: "Error al obtener las estadísticas de miembros",
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}
