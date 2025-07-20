import {NextRequest, NextResponse} from "next/server";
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
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Error al obtener los miembros del equipo",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: "Internal Server Error"
    })
  }
}