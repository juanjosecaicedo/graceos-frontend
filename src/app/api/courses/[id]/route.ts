import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS, getStatusMessage } from "@/lib/http-status";


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params
    const id = Number(ID)

    return NextResponse.json({ data: {} }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "courses/[id]")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params
    const id = Number(ID)
    const body = await request.json()

    return NextResponse.json({ message: 'Curso actualizado', data: {} }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "courses/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params
    const id = Number(ID)

    return NextResponse.json({ message: 'Curso eliminado', data: {} }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "courses/[id]")
  }
}
