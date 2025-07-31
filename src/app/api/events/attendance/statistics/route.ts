import {NextResponse} from "next/server";
import {HTTP_STATUS} from "@/lib/http-status";
import {EventAttendanceService as service} from "@/services/eventAttendanceService"

export async function GET() {
  try {
    return NextResponse.json({
      data: await service.getStatistics(),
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