import {type NextRequest, NextResponse} from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import {HTTP_STATUS} from "@/lib/http-status"
import {AttendanceService as service} from "@/services/attendanceService"

export async function GET(request: NextRequest) {
  try {

    const {filters: scopedFilters} = await service.withChurchScope(request)
    const churchIds = scopedFilters.churchIds || []

    const data = await service.getStatistics(churchIds)
    return NextResponse.json({data}, {status: HTTP_STATUS.OK})
  } catch (e) {
    return handleApiError(e, "attendance/statistics")
  }
}
