import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { NextRequest, NextResponse } from "next/server";
import { IncomeCategoryService as service } from "@/modules/incomes/services/incomeCategoryService";
import { incomeCategorySchema } from "@/modules/incomes/validations";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INCOMES")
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

    const category = await service.show(id)

    if (!category || category.length === 0) {
      return NextResponse.json({
        error: "Categoría no encontrada"
      }, {
        status: HTTP_STATUS.NOT_FOUND,
        statusText: "Not Found"
      })
    }

    return NextResponse.json({
      data: category[0]
    }, {
      status: HTTP_STATUS.OK,
      statusText: "OK"
    })
  } catch (e) {
    console.error('Error fetching income category:', e)
    return NextResponse.json({
      error: "Error al obtener la categoría de ingresos",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: "Internal Server Error"
    })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INCOMES")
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

    const updatedCategory = await service.update(id, result.data)
    return NextResponse.json({
      data: updatedCategory
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })

  } catch (e) {
    return NextResponse.json({
      error: "Error al actualizar la categoría de donaciones",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}


export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INCOMES")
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

    const category = await service.show(id)
    if (!category || category.length === 0) {
      return NextResponse.json({
        error: "Categoría no encontrada"
      }, {
        status: HTTP_STATUS.NOT_FOUND,
        statusText: getStatusMessage(HTTP_STATUS.NOT_FOUND)
      })
    }

    const deleted = await service.destroy(id)
    return NextResponse.json({
      message: "Categoría de donaciones eliminada correctamente",
      data: deleted
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })

  } catch (e) {
    return NextResponse.json({
      error: "Error al eliminar la categoría de donaciones",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }

}