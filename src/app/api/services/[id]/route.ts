import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { serviceSchema } from "@/modules/services/validations";
import { HTTP_STATUS } from "@/lib/http-status";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id } = await params
    const userId = Number.parseInt(id)
    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "services/[id]")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  const { id: ID } = await params
  const id = Number.parseInt(ID)

  try {
    const body = await request.json()
    const partialData = serviceSchema.partial()
    const result = partialData.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: "Error",
        detail: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "services/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = Number.parseInt(id)
    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "services/[id]")
  }
}
