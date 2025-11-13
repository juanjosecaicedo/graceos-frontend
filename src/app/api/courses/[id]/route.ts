import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS, getStatusMessage } from "@/lib/http-status";
import { CourseService } from "@/services/courseService";
import { courseSchema } from "@/lib/validations";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params
    const id = Number(ID)
    const data = await CourseService.show(id)
    if (!data || data.length === 0) {
      return NextResponse.json({ error: "Curso no encontrado" }, { status: HTTP_STATUS.NOT_FOUND })
    }
    // Include lessons
    const enriched = await CourseService.getCourseWithLessons(id)
    return NextResponse.json({ data: enriched }, { status: HTTP_STATUS.OK })
  } catch (e) {
    console.error('Error fetching course:', e)
    return NextResponse.json({ error: 'Error al obtener el curso' }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params
    const id = Number(ID)
    const body = await request.json()
    const validation = courseSchema.partial().safeParse(body)

    if (!validation.success) {
      return NextResponse.json({ error: "Datos inválidos", details: validation.error.errors }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const updated = await CourseService.update(id, validation.data as any, { request, userId: (auth as any).userId })
    return NextResponse.json({ message: 'Curso actualizado', data: updated }, { status: HTTP_STATUS.OK })
  } catch (e) {
    console.error('Error updating course:', e)
    return NextResponse.json({ error: 'Error al actualizar el curso' }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params
    const id = Number(ID)
    const deleted = await CourseService.destroy(id, { request, userId: (auth as any).userId })
    return NextResponse.json({ message: 'Curso eliminado', data: deleted }, { status: HTTP_STATUS.OK })
  } catch (e) {
    console.error('Error deleting course:', e)
    return NextResponse.json({ error: 'Error al eliminar el curso' }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
