import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { incomeCategorySchema } from "@/modules/incomes/validations";


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params;
    const id = parseInt(ID)

    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: "Bad Request"
      })
    }




    return NextResponse.json({
      data: {}
    }, {
      status: HTTP_STATUS.OK,
      statusText: "OK"
    })
  } catch (e) {
    return handleApiError(e, "finances/donations/categories/[id]")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  try {
    const { id: ID } = await params;
    const id = parseInt(ID)
    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    const body = await request.json()
    const partial = incomeCategorySchema.partial()
    const result = partial.safeParse(body)
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    return NextResponse.json({
      data: {}
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })

  } catch (e) {
    return handleApiError(e, "finances/donations/categories/[id]")
  }
}


export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: ID } = await params;
    const id = parseInt(ID)
    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }


    return NextResponse.json({
      message: "Categoría de donaciones eliminada correctamente",
      data: {}
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })

  } catch (e) {
    return handleApiError(e, "finances/donations/categories/[id]")
  }

}