import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS } from "@/lib/http-status";
import { CourseService } from "@/services/courseService";
import { courseEnrollmentSchema } from "@/lib/validations";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const {id: courseId} = await params
    const data = await CourseService.getEnrollmentsWithMembers(Number(courseId))
    return NextResponse.json({ data }, { status: HTTP_STATUS.OK })
  } catch (e) {
    console.error('Error fetching enrollments:', e)
    return NextResponse.json({ error: 'Error al obtener inscripciones' }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()
    const parsed = courseEnrollmentSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos", details: parsed.error.errors }, { status: HTTP_STATUS.BAD_REQUEST })
    }
    const {id: ID} = await params
    const courseId = Number(ID)
    const created = await CourseService.enrollMember(courseId, parsed.data.memberId)
    return NextResponse.json({ message: 'Miembro inscrito', data: created }, { status: HTTP_STATUS.CREATED })
  } catch (e) {
    console.error('Error enrolling member:', e)
    return NextResponse.json({ error: 'Error al inscribir el miembro' }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
