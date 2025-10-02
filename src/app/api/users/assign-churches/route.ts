import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {db} from "@/drizzle/db";
import {churches} from "@/drizzle/schema/churches";
import {eq, inArray} from "drizzle-orm";
import {HTTP_STATUS} from "@/lib/http-status";
import {userChurches} from "@/drizzle/schema/userChurches";
import {UserService as service} from "@/services/userService"


export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  const body = await request.json();
  // Handle optional multi-church assignments
  const churchIds = Array.isArray((body as any).churchIds) ? Array.from(new Set((body as any).churchIds)) : []
  const _user = await service.findBy('id', body.id)
  if (!_user) {
    throw new Error('Error al buscar el usuario')
  }
  const user = _user[0]

  if (user && (user as any).id && churchIds.length > 0) {
    const updater = await service.auth(request)
    if (!updater) {
      return NextResponse.json({ error: "Unauthorized" }, { status: HTTP_STATUS.UNAUTHORIZED })
    }

    if (!updater.isGlobal) {
      const allowed = Array.isArray(updater.churchIds) && updater.churchIds.length > 0
        ? updater.churchIds
        : (updater.churchId ? [updater.churchId] : [])
      const allAllowed = churchIds.every((id) => allowed.includes(id))
      if (!allAllowed) {
        return NextResponse.json({ error: "No tiene permisos para asignar algunas de las iglesias seleccionadas" }, { status: HTTP_STATUS.FORBIDDEN })
      }
    }

    // Verify all exist
    const existing = await db.select({ id: churches.id }).from(churches).where(inArray(churches.id, churchIds))
    const existingIds = new Set(existing.map((r) => r.id))
    const invalid = churchIds.filter((id) => !existingIds.has(id))
    if (invalid.length > 0) {
      return NextResponse.json({ error: "Algunas iglesias no existen", invalid }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    await db.transaction(async (tx) => {
      await tx.delete(userChurches).where(eq(userChurches.userId, (user as any).id))
      await tx.insert(userChurches).values(churchIds.map((cid) => ({ userId: (user as any).id, churchId: cid })) as any)
    })
  }

}