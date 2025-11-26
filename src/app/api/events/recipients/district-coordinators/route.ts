import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS } from "@/lib/http-status";
import { EventRecipientsService } from "@/modules/events/services/eventRecipientsService";

export async function GET(request: NextRequest) {
  try {
    const data = await EventRecipientsService.getDistrictCoordinators();
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: e instanceof Error ? e.message : 'Error al obtener los coordinadores de distrito'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
