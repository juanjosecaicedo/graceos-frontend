import { type NextRequest, NextResponse } from "next/server"
import { CommunicationTemplateService as service } from "@/services/communicationTemplateService";
import { communicationTemplatesSchema } from "@/lib/zod-validations/communicationTemplates";
import { HTTP_STATUS } from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COMMUNICATION_TEMPLATES");
  if (!auth.ok) return auth.response;

  const { id: ID } = await params;

  const id = Number.parseInt(ID)
  const user = await service.show(id)
  return NextResponse.json(user)
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COMMUNICATION_TEMPLATES");
  if (!auth.ok) return auth.response;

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

    const data = await service.update(id, result.data, { request, userId: (auth as any).userId })

    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    })

  } catch (e) {
    return NextResponse.json({
      error: "Error al actualizar el registro",
      details: e instanceof Error ? e.message : "Error desconocido"
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COMMUNICATION_TEMPLATES");

  if (!auth.ok) return auth.response;

  const { id: ID } = await params;

  const id = Number.parseInt(ID)
  if (isNaN(id)) return NextResponse.json({
    error: "Invalid id",
  }, {
    status: HTTP_STATUS.BAD_REQUEST
  })

  try {
    const result = await service.destroy(id, { request, userId: (auth as any).userId })
    return NextResponse.json({
      result
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error al eliminar el registro",
      details: e instanceof Error ? e.message : "Error desconocido"
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    })
  }
}
