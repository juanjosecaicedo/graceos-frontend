import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"
import { ChurchService } from "@/modules/churches/services/churchService"

export async function GET(request: NextRequest) {
  try {
    // Only return active churches for public registration
    const filters = { status: 'activa' }
    const data = await ChurchService.fieldData(1, 1000, filters)
    
    return NextResponse.json({
      data: data.data
    }, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "public/churches")
  }
}
