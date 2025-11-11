import {type NextRequest, NextResponse} from "next/server"
import {HTTP_STATUS} from "@/lib/http-status"
import {AttendanceService as service} from "@/services/attendanceService"

export async function GET(request: NextRequest) {
  try {

    const filters: Record<string, any> = {};
    let churchIds = []
    const {filters: scopedFilters} = await service.withChurchScope(request, filters)
    if (scopedFilters.churchIds) {
      churchIds = scopedFilters.churchIds
    }

    const data = await service.getStatistics(churchIds)
    return NextResponse.json({data}, {status: HTTP_STATUS.OK})
  } catch (e) {
    return NextResponse.json({
      error: e
    }, {status: HTTP_STATUS.INTERNAL_SERVER_ERROR})
  }
}
