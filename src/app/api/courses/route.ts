import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS, getStatusMessage } from "@/lib/http-status";
import { CourseService } from "@/services/courseService";
import { courseQuerySchema, courseSchema } from "@/lib/validations";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)
    const parsed = courseQuerySchema.safeParse({
      search: searchParams.get("search") || undefined,
      page: searchParams.get("page") || undefined,
      perPage: searchParams.get("perPage") || undefined,
      orderDirection: searchParams.get("orderDirection") || undefined,
      orderBy: searchParams.get("orderBy") || undefined,
      level: searchParams.get("level") || undefined,
      status: searchParams.get("status") || undefined,
      churchId: searchParams.get("churchId") || undefined,
    })

    if (!parsed.success) {
      return NextResponse.json({ error: "Parámetros inválidos", details: parsed.error.errors }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const { filters } = await CourseService.withChurchScope(request, parsed.data)
    const result = await CourseService.index(parsed.data.page!, parsed.data.perPage!, filters)

    return NextResponse.json(result, { status: HTTP_STATUS.OK, statusText: getStatusMessage(HTTP_STATUS.OK) })
  } catch (e) {
    console.error("Error fetching courses:", e)
    return NextResponse.json({ error: "Error al obtener los cursos" }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "COURSES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()
    const validation = courseSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json({ error: "Datos inválidos", details: validation.error.errors }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const { filters: scoped } = await CourseService.withChurchScope(request, { churchId: (validation.data as any).churchId })

    const scopedChurchId = Array.isArray((scoped as any).churchId)
      ? (scoped as any).churchId[0]
      : (scoped as any).churchId

    if (!scopedChurchId) {
      return NextResponse.json({ error: "No tiene permisos para crear el curso en la iglesia indicada" }, { status: HTTP_STATUS.FORBIDDEN })
    }

    const payload = { ...validation.data, churchId: scopedChurchId }

    const created = await CourseService.store(payload as any, { request, userId: (auth as any).userId })

    return NextResponse.json({ message: "Curso creado exitosamente", data: created }, { status: HTTP_STATUS.CREATED })
  } catch (e) {
    console.error("Error creating course:", e)
    return NextResponse.json({ error: "Error al crear el curso" }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
