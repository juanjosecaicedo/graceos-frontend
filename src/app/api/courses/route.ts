import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS, getStatusMessage } from "@/lib/http-status";

import { courseQuerySchema, courseSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {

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

    return NextResponse.json({ data: {}, status: HTTP_STATUS.OK, statusText: getStatusMessage(HTTP_STATUS.OK) })
  } catch (e) {
    return handleApiError(e, "courses")
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = courseSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json({ error: "Datos inválidos", details: validation.error.format() }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    return NextResponse.json({ message: "Curso creado exitosamente", data: {} }, { status: HTTP_STATUS.CREATED })
  } catch (e) {
    return handleApiError(e, "courses")
  }
}
