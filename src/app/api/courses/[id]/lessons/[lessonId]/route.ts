import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS } from "@/lib/http-status";
import { CourseService } from "@/services/courseService";
import { courseLessonSchema } from "@/lib/validations";
import { requireApiAccess } from "@/lib/permissionManager";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string, lessonId: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = courseLessonSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos", details: parsed.error.errors }, { status: HTTP_STATUS.BAD_REQUEST });
    }
    const p = await params
    const lessonId = Number(p.lessonId);
    const updated = await CourseService.updateLesson(lessonId, parsed.data as any);
    return NextResponse.json({ message: 'Lección actualizada', data: updated }, { status: HTTP_STATUS.OK });
  } catch (e) {
    console.error('Error updating lesson:', e);
    return NextResponse.json({ error: 'Error al actualizar la lección' }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
  }
}
