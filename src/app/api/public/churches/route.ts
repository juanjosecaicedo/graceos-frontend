import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"

export async function GET(request: NextRequest) {
  try {
    // Only return active churches for public registration
    const filters = { status: 'activa' }

    return NextResponse.json({
      data: {}
    }, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "public/churches")
  }
}
