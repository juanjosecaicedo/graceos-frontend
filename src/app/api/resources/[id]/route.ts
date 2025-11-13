import { NextRequest, NextResponse } from "next/server"
import { ResourceService as service } from "@/services/resourceService"
import { resourceSchema } from "@/lib/validations"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"
import { ResourceRepository } from "@/repositories/resourceRepository"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "LIBRARY");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params
    const id = Number(ID)
    const rows = await service.show(id)
    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: "Recurso no encontrado" }, { status: HTTP_STATUS.NOT_FOUND })
    }
    const resource = rows[0]
    const visibleChurchIds = await ResourceRepository.getVisibleChurchIds(id)
    return NextResponse.json({ data: { ...resource, visibleChurchIds } }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return NextResponse.json({ error: e }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "LIBRARY");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params
    const id = Number(ID)
    const body = await request.json()
    const result = resourceSchema.partial().safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const payload = result.data

    const updated = await service.update(id, {
      title: payload.title,
      description: payload.description,
      type: payload.type,
      category: payload.category,
      tags: payload.tags,
      fileUrl: payload.fileUrl,
    } as any, { request, userId: (auth as any).userId, payload } as any)

    return NextResponse.json({ data: updated }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return NextResponse.json({ error: e }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "LIBRARY");
  if (!auth.ok) return auth.response;

  try {
    const {id: ID} = await params
    const id = Number(ID)
    await service.destroy(id)
    return NextResponse.json({}, { status: HTTP_STATUS.NO_CONTENT })
  } catch (e) {
    return NextResponse.json({ error: e }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
