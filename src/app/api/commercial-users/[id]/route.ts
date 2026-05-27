import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  const { id: ID } = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    { error: "Invalid id" },
    { status: HTTP_STATUS.BAD_REQUEST }
  )

  try {


    return NextResponse.json({
      data: {}
    }, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "commercial-users/[id]")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  const { id: ID } = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    { error: "Invalid id" },
    { status: HTTP_STATUS.BAD_REQUEST }
  )

  try {
    const body = await request.json();

    return NextResponse.json({
      data: {}
    }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "commercial-users/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  const { id: ID } = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    { error: "Invalid id" },
    { status: HTTP_STATUS.BAD_REQUEST }
  )

  try {
    return NextResponse.json({}, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "commercial-users/[id]")
  }
}