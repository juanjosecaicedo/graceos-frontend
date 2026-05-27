import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  try {
    const { searchParams } = new URL(request.url)
    const memberId = Number(searchParams.get('memberId'))
    const { id: ID } = await params
    const courseId = Number(ID)

    return NextResponse.json({ data: {} }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "courses/[id]/progress")
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    return NextResponse.json({}, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "courses/[id]/progress")
  }
}
