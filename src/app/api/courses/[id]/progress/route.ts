import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";
import { CourseService } from "@/services/courseService";
import { lessonProgressSchema } from "@/lib/validations";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)
    const memberId = Number(searchParams.get('memberId'))
    const {id:ID} = await params
    const courseId = Number(ID)
    if (!memberId || Number.isNaN(memberId)) {
      return NextResponse.json({ error: "memberId requerido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }
    const data = await CourseService.getMemberProgressForCourse(courseId, memberId)
    if (!data) {
      return NextResponse.json({ error: "Inscripción no encontrada" }, { status: 404 })
    }
    return NextResponse.json({ data }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "courses/[id]/progress")
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()
    const parsed = lessonProgressSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos", details: parsed.error.errors }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const { enrollmentId, lessonId, completed } = parsed.data
    await CourseService.toggleLessonCompletion(enrollmentId, lessonId, completed)

    return NextResponse.json({ message: 'Progreso actualizado' }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "courses/[id]/progress")
  }
}
