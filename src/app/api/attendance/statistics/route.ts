import {type NextRequest, NextResponse} from "next/server"
import {HTTP_STATUS} from "@/lib/http-status"
import {AttendanceService as service} from "@/services/attendanceService"

export async function GET(request: NextRequest) {
  try {
    const data = await service.getStatistics(null)
    return NextResponse.json({ data }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return NextResponse.json({
      error: e
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
