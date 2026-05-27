import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS } from "@/lib/http-status";


export async function GET(request: NextRequest) {
  try {
    const params = new URL(request.url).searchParams;
    const yearParam = params.get('year')
    const year = yearParam ? Number(yearParam) : new Date().getFullYear();

    return NextResponse.json({
      data: {
        events: [],
        donations: [],
        incomes: [],
        members: [],
        eventAttendance: [],
        financial: [],
      }
    }, {
      status: HTTP_STATUS.OK,
    })

  } catch (error) {
    return NextResponse.json({
      error: 'Error al obtener las estadísticas.',
      details: error instanceof Error ? error.message : 'Error   desconocido',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}