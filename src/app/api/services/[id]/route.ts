import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { ServiceService as service } from "@/modules/services/services/serviceService";
import { serviceSchema } from "@/modules/services/validations";
import { HTTP_STATUS } from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params
    const userId = Number.parseInt(id)
    const event = await service.show(userId)
    return NextResponse.json(event, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "services/[id]")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;
  const { id: ID } = await params
  const id = Number.parseInt(ID)

  try {
    const body = await request.json()
    const partialData = serviceSchema.partial()
    const result = partialData.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: "Error",
        detail: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const user = await service.auth(request)
    if (!user) {
      return NextResponse.json({
        error: "No hay usuario autenticado"
      }, {
        status: HTTP_STATUS.UNAUTHORIZED
      })
    }

    const event = await service.update(id, result.data, { request, userId: (auth as any).userId })
    return NextResponse.json(event, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "services/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "SERVICES");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params
    const userId = Number.parseInt(id)
    const result = await service.destroy(userId, { request, userId: (auth as any).userId })
    return NextResponse.json(result, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "services/[id]")
  }
}
