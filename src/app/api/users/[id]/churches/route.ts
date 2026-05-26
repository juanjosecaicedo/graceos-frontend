import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { db } from "@/drizzle/db";
import { churches, userChurches } from "@/drizzle/schema";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { HTTP_STATUS } from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";

const bodySchema = z.object({
  churchIds: z.array(z.number().int().positive()).default([]),
});

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const userId = Number.parseInt(id);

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
    return handleApiError(e, "users/[id]/churches")
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const userId = Number.parseInt(id);
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos", details: parsed.error.format() }, { status: HTTP_STATUS.BAD_REQUEST });
    }

    const targetIds = Array.from(new Set(parsed.data.churchIds));

    return NextResponse.json({ message: "Iglesias asignadas actualizadas" }, { status: HTTP_STATUS.OK });
  } catch (e) {
    return handleApiError(e, "users/[id]/churches")
  }
}
