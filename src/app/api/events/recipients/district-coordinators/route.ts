import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";
import { EventRecipientsService } from "@/modules/events/services/eventRecipientsService";

export async function GET(request: NextRequest) {
  try {
    const data = await EventRecipientsService.getDistrictCoordinators();
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "events/recipients/district-coordinators")
  }
}
