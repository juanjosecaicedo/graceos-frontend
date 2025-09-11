import { NextRequest, NextResponse } from "next/server"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"
import { ChurchService as service } from "@/services/churchService"
import { z } from "zod"

// Simple query schema for field endpoints
const fieldQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1).optional(),
  perPage: z.coerce.number().min(1).max(500).default(500).optional(),
})

export async function GET(request: NextRequest) {
  // Require view permission on churches
  const auth = await requireApiAccess(request, "CHURCHES")
  if (!auth.ok) return auth.response

  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries())
    const result = fieldQuerySchema.safeParse(query)
    if (!result.success) {
      return NextResponse.json({
        error: "Error en la validación de los parámetros de la consulta",
        details: result.error.format(),
      }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const { page = 1, perPage = 500, search } = result.data
    const filters: Record<string, any> = {}
    if (search) filters.search = search

    // Obtain minimal data set for selects
    const data = await service.fieldData(page, perPage, filters)

    // For field endpoints, return only the array for convenience
    return NextResponse.json({ data: data.data }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return NextResponse.json({ error: e }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
