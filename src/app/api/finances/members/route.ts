import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "finances/members")
  }
}