import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";


export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string, enrollmentId: string }> }) {
  try {
    const p = await params
    const enrollmentId = Number(p.enrollmentId);
    return NextResponse.json({ message: 'Inscripción eliminada', data: {} }, { status: HTTP_STATUS.OK });
  } catch (e) {
    return handleApiError(e, "courses/[id]/enrollments/[enrollmentId]")
  }
}
