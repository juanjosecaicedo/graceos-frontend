import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireApiAccess } from "@/lib/permissionManager"
import { ChurchService as service } from "@/modules/churches/services/churchService"
import { HTTP_STATUS } from "@/lib/http-status"

const metaItemSchema = z.object({
  name: z.string().min(1),
  value: z.union([z.string(), z.number(), z.boolean()]).transform((v) => String(v)),
  visible: z.number().int().min(0).max(1).optional(),
})

const setMetasSchema = z.object({
  metas: z.array(metaItemSchema).min(1),
  mode: z.enum(["merge", "replace"]).optional(),
})

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "CHURCHES")
  if (!auth.ok) return auth.response
  const { id: ID } = await context.params

  try {
    const churchId = Number(ID)
    if (!Number.isFinite(churchId) || churchId <= 0) {
      return NextResponse.json({ error: "ID inválido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    // Scope validation: ensure user can access this church
    const { user, filters } = await service.withChurchScope(request, { churchId })
    if (!user.isGlobal) {
      // if user is not global, he must belong to this church scope
      const allowedId = filters.churchId
      if (allowedId && Number(allowedId) !== churchId) {
        return NextResponse.json({ error: "No autorizado" }, { status: HTTP_STATUS.FORBIDDEN })
      }
    }

    const metas = await service.listMeta(churchId)
    return NextResponse.json({ data: metas }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Error" }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "CHURCHES")
  if (!auth.ok) return auth.response
  const { id: ID } = await context.params

  try {
    const churchId = Number(ID)
    if (!Number.isFinite(churchId) || churchId <= 0) {
      return NextResponse.json({ error: "ID inválido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    // Scope validation
    const { user, filters } = await service.withChurchScope(request, { churchId })
    if (!user.isGlobal) {
      const allowedId = filters.churchId
      if (allowedId && Number(allowedId) !== churchId) {
        return NextResponse.json({ error: "No autorizado" }, { status: HTTP_STATUS.FORBIDDEN })
      }
    }

    const json = await request.json().catch(() => ({}))
    const parsed = setMetasSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    await service.setMetas(churchId, parsed.data.metas, { mode: parsed.data.mode ?? 'merge' })

    return NextResponse.json({ ok: true }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Error" }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
