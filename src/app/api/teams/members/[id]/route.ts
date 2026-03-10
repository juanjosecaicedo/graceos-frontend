import {NextRequest, NextResponse} from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import {HTTP_STATUS} from "@/lib/http-status";
import {TeamService as service} from "@/services/teamService";


export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  try {
    const {id} = await params
    const data = await service.getMemberTeams(parseInt(id, 10))
    return NextResponse.json({data}, {
      status: HTTP_STATUS.OK,
      statusText: "OK"
    })
  } catch (e) {
    return handleApiError(e, "teams/members/[id]")
  }
}