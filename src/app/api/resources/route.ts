import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { ResourceService as service } from "@/services/resourceService"
import { resourceQuerySchema, resourceSchema } from "@/lib/validations"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "LIBRARY");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries())
    const result = resourceQuerySchema.safeParse(query)
    if (!result.success) {
      return NextResponse.json({
        error: "Error en la validación de los parámetros de la consulta",
        details: result.error.format()
      }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const { page, perPage, search, type, category } = result.data as any
    const filters: Record<string, any> = {}
    if (search) filters.search = search
    if (type) filters.type = type
    if (category) filters.category = category

    const { filters: scopedFilters } = await service.withVisibilityScope(request, filters)

    const data = await service.index(page, perPage, scopedFilters)
    return NextResponse.json(data, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "resources")
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "LIBRARY");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()
    const result = resourceSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({
        error: "Error en la validación",
        details: result.error.format()
      }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const user = await service.auth(request)
    if (!user) {
      return NextResponse.json({ error: "No hay usuario autenticado" }, { status: HTTP_STATUS.UNAUTHORIZED })
    }

    const payload = result.data

    const created = await service.store({
      title: payload.title,
      description: payload.description,
      type: payload.type,
      category: payload.category,
      tags: payload.tags,
      fileUrl: payload.fileUrl,
      authorName: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email,
    } as any, { request, userId: (auth as any).userId, payload } as any)

    return NextResponse.json({ data: created }, { status: HTTP_STATUS.CREATED })
  } catch (e) {
    return handleApiError(e, "resources")
  }
}
