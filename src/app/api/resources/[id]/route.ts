import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { resourceSchema } from "@/lib/validations"
import { HTTP_STATUS } from "@/lib/http-status"


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params
    const id = Number(ID)

    return NextResponse.json({ data: {} }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "resources/[id]")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params
    const id = Number(ID)
    const body = await request.json()
    const result = resourceSchema.partial().safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const payload = result.data



    return NextResponse.json({ data: {} }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "resources/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params
    const id = Number(ID)
    return NextResponse.json({}, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "resources/[id]")
  }
}
