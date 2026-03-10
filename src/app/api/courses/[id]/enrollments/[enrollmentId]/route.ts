import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";
import { CourseService } from "@/services/courseService";
import { requireApiAccess } from "@/lib/permissionManager";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string, enrollmentId: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const p = await params
    const enrollmentId = Number(p.enrollmentId);
    const deleted = await CourseService.deleteEnrollment(enrollmentId);
    return NextResponse.json({ message: 'Inscripción eliminada', data: deleted }, { status: HTTP_STATUS.OK });
  } catch (e) {
    return handleApiError(e, "courses/[id]/enrollments/[enrollmentId]")
  }
}
