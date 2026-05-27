import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()

    return NextResponse.json({ data: {} }, { status: HTTP_STATUS.CREATED })
  } catch (e) {
    return handleApiError(e, "courses/[id]/lessons")
  }
}
