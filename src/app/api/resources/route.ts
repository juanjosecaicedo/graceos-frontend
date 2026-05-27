import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { resourceQuerySchema, resourceSchema } from "@/lib/validations"
import { HTTP_STATUS } from "@/lib/http-status"

export async function GET(request: NextRequest) {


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



    return NextResponse.json({}, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "resources")
  }
}

export async function POST(request: NextRequest) {


  try {
    const body = await request.json()
    const result = resourceSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({
        error: "Error en la validación",
        details: result.error.format()
      }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    return NextResponse.json({ data: {} }, { status: HTTP_STATUS.CREATED })
  } catch (e) {
    return handleApiError(e, "resources")
  }
}
