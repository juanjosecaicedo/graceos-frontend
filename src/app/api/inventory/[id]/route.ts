import {NextRequest, NextResponse} from "next/server";
import {InventoryService as service} from "@/services/inventoryService";
import {inventorySchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";
import {requireApiAccess} from "@/lib/permissionManager";
import {parseDate} from "@/lib/utils";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INVENTORY");
  if (!auth.ok) return auth.response;

  try {
    const {id} = await params
    const userId = Number.parseInt(id)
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

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INVENTORY");
  if (!auth.ok) return auth.response;

  const {id} = await params

  try {
    const body = await request.json()
    if (body.acquisitionDate) {
      body.acquisitionDate = parseDate(body.acquisitionDate)
    }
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

    const inventory = await service.update(Number.parseInt(id), formattedData, {request, userId: (auth as any).userId})
    return NextResponse.json(inventory, {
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

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INVENTORY");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  const id = Number.parseInt(ID)
  try {
    const event = await service.destroy(id, {request, userId: (auth as any).userId})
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
