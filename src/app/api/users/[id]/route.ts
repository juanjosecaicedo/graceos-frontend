import {type NextRequest, NextResponse} from "next/server"
import bcrypt from "bcrypt"
import {UserService as service} from "@/services/userService";
import {userSchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";
import { db } from "@/drizzle/db";
import { churches, userChurches } from "@/drizzle/schema";
import { inArray, eq } from "drizzle-orm";

export async function GET(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id)
  const user = await service.show(id)
  return NextResponse.json(user)
}

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  const {id} = await params;
  const body = await request.json();

  try {
    const partial = userSchema.partial();
    const result = partial.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const formattedData = {
      ...result.data,
      roleId: result.data.roleId ? Number.parseInt(result.data.roleId) : undefined,
    }

    const user = await service.update(Number.parseInt(id), formattedData, { request, userId: (auth as any).userId })

    // Handle optional multi-church assignments
    const churchIds = Array.isArray((result.data as any).churchIds) ? Array.from(new Set((result.data as any).churchIds)) : []
    if (churchIds.length > 0) {
      const updater = await service.auth(request)
      if (!updater) {
        return NextResponse.json({ error: "Unauthorized" }, { status: HTTP_STATUS.UNAUTHORIZED })
      }

      if (!updater.isGlobal) {
        const allowed = Array.isArray(updater.churchIds) && updater.churchIds.length > 0
          ? updater.churchIds
          : (updater.churchId ? [updater.churchId] : [])
        const allAllowed = churchIds.every((cid) => allowed.includes(cid))
        if (!allAllowed) {
          return NextResponse.json({ error: "No tiene permisos para asignar algunas de las iglesias seleccionadas" }, { status: HTTP_STATUS.FORBIDDEN })
        }
      }

      const existing = await db.select({ id: churches.id }).from(churches).where(inArray(churches.id, churchIds))
      const existingIds = new Set(existing.map((r) => r.id))
      const invalid = churchIds.filter((id) => !existingIds.has(id))
      if (invalid.length > 0) {
        return NextResponse.json({ error: "Algunas iglesias no existen", invalid }, { status: HTTP_STATUS.BAD_REQUEST })
      }

      await db.transaction(async (tx) => {
        await tx.delete(userChurches).where(eq(userChurches.userId, Number.parseInt(id)))
        await tx.insert(userChurches).values(churchIds.map((cid) => ({ userId: Number.parseInt(id), churchId: cid })) as any)
      })
    }

    return NextResponse.json(user, {
      status: HTTP_STATUS.OK
    })

  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    })
  }
}

export async function DELETE(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "USERS");

  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id)
  try {
    const result = await service.destroy(id, { request, userId: (auth as any).userId })
    return NextResponse.json({
      result
    })
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    })
  }
}
