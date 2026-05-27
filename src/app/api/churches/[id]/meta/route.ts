import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"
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

  const { id: ID } = await context.params

  try {
    const churchId = Number(ID)
    if (!Number.isFinite(churchId) || churchId <= 0) {
      return NextResponse.json({ error: "ID inválido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }


  } catch (e) {
    return handleApiError(e, "churches/[id]/meta")
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {

  const { id: ID } = await context.params

  try {
    const churchId = Number(ID)
    if (!Number.isFinite(churchId) || churchId <= 0) {
      return NextResponse.json({ error: "ID inválido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }



    return NextResponse.json({ ok: true }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return handleApiError(e, "churches/[id]/meta")
  }
}
