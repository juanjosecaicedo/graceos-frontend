import { NextRequest, NextResponse } from "next/server";
import { db } from "@/drizzle/db";
import { churches, userChurches } from "@/drizzle/schema";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { HTTP_STATUS } from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";
import { UserService } from "@/services/userService";

const bodySchema = z.object({
  churchIds: z.array(z.number().int().positive()).default([]),
});

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  try {
    const userId = Number.parseInt(params.id);

    // List assigned churches with basic info
    const links = await db
      .select({
        id: userChurches.id,
        churchId: userChurches.churchId,
        name: churches.name,
        type: churches.type,
      })
      .from(userChurches)
      .leftJoin(churches, eq(churches.id, userChurches.churchId))
      .where(eq(userChurches.userId, userId));

    return NextResponse.json({
      data: links,
      churchIds: links.map((l) => l.churchId).filter((v): v is number => typeof v === "number"),
    });
  } catch (e) {
    console.error("Error fetching user churches:", e);
    return NextResponse.json({ error: "Error al obtener las iglesias del usuario" }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  try {
    const userId = Number.parseInt(params.id);
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos", details: parsed.error.format() }, { status: HTTP_STATUS.BAD_REQUEST });
    }

    const targetIds = Array.from(new Set(parsed.data.churchIds));

    // Scope check: non-global updater can only assign within their allowed churches
    const updater = await UserService.auth(request);
    if (!updater) return NextResponse.json({ error: "Unauthorized" }, { status: HTTP_STATUS.UNAUTHORIZED });

    if (!updater.isGlobal) {
      const allowed = Array.isArray(updater.churchIds) && updater.churchIds.length > 0
        ? updater.churchIds
        : (updater.churchId ? [updater.churchId] : []);

      const allAllowed = targetIds.every((id) => allowed.includes(id));
      if (!allAllowed) {
        return NextResponse.json({ error: "No tiene permisos para asignar algunas de las iglesias seleccionadas" }, { status: HTTP_STATUS.FORBIDDEN });
      }
    }

    // Optional: verify all churchIds exist
    if (targetIds.length > 0) {
      const existing = await db.select({ id: churches.id }).from(churches).where(inArray(churches.id, targetIds));
      const existingIds = new Set(existing.map((r) => r.id));
      const invalid = targetIds.filter((id) => !existingIds.has(id));
      if (invalid.length > 0) {
        return NextResponse.json({ error: "Algunas iglesias no existen", invalid }, { status: HTTP_STATUS.BAD_REQUEST });
      }
    }

    // Replace assignments transactionally
    await db.transaction(async (tx) => {
      await tx.delete(userChurches).where(eq(userChurches.userId, userId));
      if (targetIds.length > 0) {
        await tx.insert(userChurches).values(targetIds.map((cid) => ({ userId, churchId: cid })) as any);
      }
    });

    return NextResponse.json({ message: "Iglesias asignadas actualizadas" }, { status: HTTP_STATUS.OK });
  } catch (e) {
    console.error("Error updating user churches:", e);
    return NextResponse.json({ error: "Error al actualizar las iglesias del usuario" }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
  }
}
