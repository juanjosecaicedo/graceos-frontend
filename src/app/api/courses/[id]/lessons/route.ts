import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";
import { CourseService } from "@/services/courseService";
import { courseLessonSchema } from "@/lib/validations";
import { requireApiAccess } from "@/lib/permissionManager";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()
    const parsed = courseLessonSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos", details: parsed.error.errors }, { status: HTTP_STATUS.BAD_REQUEST })
    }
    const {id: ID} = await params
    const courseId = Number(ID)
    const created = await CourseService.addLesson(courseId, parsed.data as any)
    return NextResponse.json({ message: 'Lección agregada', data: created }, { status: HTTP_STATUS.CREATED })
  } catch (e) {
    return handleApiError(e, "courses/[id]/lessons")
  }
}
