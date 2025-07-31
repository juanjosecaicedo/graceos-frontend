import {NextRequest, NextResponse} from "next/server";
import {InventoryService as service} from "@/services/inventoryService";
import {inventorySchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET(request: NextRequest, {params}: { params: { id: string } }) {
  try {
    const userId = Number.parseInt(params.id)
    const event = await service.show(userId)
    return NextResponse.json(event, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: "Ha ",
      details: e instanceof Error ? e.message : "Error desconocido"
    })
  }
}

export async function PUT(request: NextRequest, {params}: { params: { id: string } }) {
  const id = Number.parseInt(params.id)

  try {
    const body = await request.json()
    const partialData = inventorySchema.partial()
    const result = partialData.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const formattedData = {
      ...result.data,
      acquisitionDate: result.data.acquisitionDate ? new Date(result.data.acquisitionDate) : undefined,
      acquisitionValue: result.data.acquisitionValue ? Number.parseFloat(result.data.acquisitionValue) : undefined,
    };

    const event = await service.update(id, formattedData)
    return NextResponse.json(event, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function DELETE(request: NextRequest, {params}: { params: { id: string } }) {

  const id = Number.parseInt(params.id)
  try {
    const event = await service.destroy(id)
    return NextResponse.json(event, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}
