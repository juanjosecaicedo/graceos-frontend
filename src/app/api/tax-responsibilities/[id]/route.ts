import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";
import { ResponsibilityService as service } from "@/modules/commercial-users/services/responsibilityService";
import { taxResponsibilitySchema } from "@/modules/commercial-users/validations/tax-responsibilities";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  const { id: ID } = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    { error: "Invalid id" },
    { status: HTTP_STATUS.BAD_REQUEST }
  )

  try {
    return NextResponse.json({ data: {} }, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "tax-responsibilities/[id]")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: ID } = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    { error: "Invalid id" },
    { status: HTTP_STATUS.BAD_REQUEST }
  )

  try {
    const body = await request.json()
    const partial = taxResponsibilitySchema.partial();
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
    return handleApiError(e, "tax-responsibilities/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: ID } = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    { error: "Invalid id" },
    { status: HTTP_STATUS.BAD_REQUEST }
  )

  try {



    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    })


  } catch (e) {
    return handleApiError(e, "tax-responsibilities/[id]")
  }
}