import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { EventRecipientsService } from "@/modules/events/services/eventRecipientsService";
import { HTTP_STATUS } from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "NEWS");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");

    let result;
    switch (type) {
      case "districts":
        result = await EventRecipientsService.getDistricts();
        break;
      case "district_coordinators":
        result = await EventRecipientsService.getDistrictCoordinators();
        break;
      case "members":
        result = await EventRecipientsService.getMembers();
        break;
      case "churches":
        result = await EventRecipientsService.getChurches();
        break;
      case "teams":
        result = await EventRecipientsService.getTeams();
        break;
      case "team_leaders":
        result = await EventRecipientsService.getTeamLeaders();
        break;
      case "church_leaders":
        result = await EventRecipientsService.getChurchLeaders();
        break;
      case "shepherds":
        result = await EventRecipientsService.getShepherds();
        break;
      default:
        return NextResponse.json({ error: "Tipo de destinatario inválido" }, { status: HTTP_STATUS.BAD_REQUEST });
    }

    return NextResponse.json(result, { status: HTTP_STATUS.OK });
  } catch (e) {
    return handleApiError(e, "news/recipients")
  }
}
