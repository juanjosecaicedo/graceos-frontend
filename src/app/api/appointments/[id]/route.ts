import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const p = await params

    const id = Number(p.id)
    if (isNaN(id)) return NextResponse.json(
      { error: "ID inválido" }, { status: HTTP_STATUS.BAD_REQUEST }
    )

    const body = await request.json()
    const { status } = body || {}

    if (!id || !status) {
      return NextResponse.json({ error: "ID o estado inválido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    return NextResponse.json({ data: {} }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "appointments/[id]")
  }
}
