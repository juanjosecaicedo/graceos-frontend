import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS } from "@/lib/http-status";
import { EventService as service } from "@/modules/events/services/eventService";
import { requireApiAccess } from "@/lib/permissionManager";
import { eventQuerySchema } from "@/modules/events/validations";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "EVENTS");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries())
    const result = eventQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const churchIds = await service.getChurchIds(request, result.data)

    return NextResponse.json({
      data: await service.getStatistics(churchIds),
    }, {
      status: HTTP_STATUS.OK,
    })

  } catch (error) {
    return NextResponse.json({
      error: 'Error al obtener las estadísticas.',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}