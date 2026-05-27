import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"

import { HTTP_STATUS } from "@/lib/http-status";


export async function GET(request: NextRequest) {


  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries())



    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "commercial-users")
  }
}

export async function POST(request: NextRequest) {

  try {

    return NextResponse.json({
      data: {}
    }, {
      status: HTTP_STATUS.CREATED
    })
  } catch (e) {
    return handleApiError(e, "commercial-users")
  }
}