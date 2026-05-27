import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { pastoralAppointmentSchema } from "@/lib/validations";
import { HTTP_STATUS } from "@/lib/http-status";
import { parseDate } from "@/lib/utils";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id } = await params
    const userId = Number.parseInt(id)
    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "pastoral-agenda/[id]")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: ID } = await params
  const id = Number.parseInt(ID)

  try {
    const body = await request.json()
    if (body.date) body.date = parseDate(body.date)

    const partialData = pastoralAppointmentSchema.partial()
    const result = partialData.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "pastoral-agenda/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  const { id: ID } = await params
  const id = Number.parseInt(ID)
  try {
    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "pastoral-agenda/[id]")
  }
}
