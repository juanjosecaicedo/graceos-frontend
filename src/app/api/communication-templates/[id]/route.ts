import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { communicationTemplatesSchema } from "@/lib/zod-validations/communicationTemplates";
import { HTTP_STATUS } from "@/lib/http-status";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  const { id: ID } = await params;

  const id = Number.parseInt(ID)
  return NextResponse.json({})
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  const { id: ID } = await params;
  const id = Number.parseInt(ID)

  if (isNaN(id)) return NextResponse.json({
    error: "Invalid id",
  }, {
    status: HTTP_STATUS.BAD_REQUEST
  })

  try {
    const body = await request.json();
    const partial = communicationTemplatesSchema.partial();
    const result = partial.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }


    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })

  } catch (e) {
    return handleApiError(e, "communication-templates/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  const { id: ID } = await params;

  const id = Number.parseInt(ID)
  if (isNaN(id)) return NextResponse.json({
    error: "Invalid id",
  }, {
    status: HTTP_STATUS.BAD_REQUEST
  })

  try {
    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "communication-templates/[id]")
  }
}
