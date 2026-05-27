import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"

import { HTTP_STATUS } from "@/lib/http-status";
import { districtsSchema } from "@/lib/zod-validations";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const p = await params
    const id = Number.parseInt(p.id)

    if (isNaN(id)) return NextResponse.json({
      error: "Invalid id",
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    }
    )


    return NextResponse.json({ data: {} }, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "districts/[id]")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const p = await params
    const id = Number.parseInt(p.id)

    const body = await request.json()
    const partialData = districtsSchema.partial()
    const result = partialData.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    return NextResponse.json({ data: {} }, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "districts/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const p = await params
    const id = Number.parseInt(p.id)

    return NextResponse.json({ data: {} }, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "districts/[id]")
  }
}