import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";

import { courseEnrollmentSchema } from "@/lib/validations";


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  try {
    const { id: courseId } = await params
    return NextResponse.json({}, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "courses/[id]/enrollments")
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: ID } = await params
    const courseId = Number(ID)
    return NextResponse.json({ message: 'Miembro inscrito', data: {} }, { status: HTTP_STATUS.CREATED })
  } catch (e) {
    return handleApiError(e, "courses/[id]/enrollments")
  }
}
