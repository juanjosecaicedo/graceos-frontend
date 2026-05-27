import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    return NextResponse.json({}, {
      status: HTTP_STATUS.OK,
      statusText: "OK"
    })
  } catch (e) {
    return handleApiError(e, "teams/members/[id]")
  }
}