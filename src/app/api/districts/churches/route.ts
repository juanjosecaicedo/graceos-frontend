import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {db} from "@/drizzle/db";
import {churchDistricts} from "@/drizzle/schema/churchDistricts";
import {and, eq, inArray, notInArray, sql} from "drizzle-orm";
import {HTTP_STATUS} from "@/lib/http-status";
import {z} from "zod";

const assignSchema = z.object({
  districtId: z.number(),
  churchIds: z.array(z.number()).default([]),
});

// Optional: list churches assigned for a district via query param ?districtId=ID
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, 'DISTRICTS');
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)
    const districtIdStr = searchParams.get('districtId')
    if (!districtIdStr) {
      return NextResponse.json({ error: 'districtId es requerido' }, { status: HTTP_STATUS.BAD_REQUEST })
    }
    const districtId = Number(districtIdStr)
    if (Number.isNaN(districtId)) {
      return NextResponse.json({ error: 'districtId inválido' }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const rows = await db.select({
      id: churchDistricts.churchId,
    }).from(churchDistricts).where(eq(churchDistricts.districtId, districtId))

    return NextResponse.json({ data: rows.map(r => r.id) }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return NextResponse.json({ error: 'Error interno', details: e instanceof Error ? e.message : 'Unknown error' }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, 'DISTRICTS');
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = assignSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    const {districtId, churchIds} = parsed.data

    // Normalize unique values
    const uniqueChurchIds = Array.from(new Set(churchIds))

    // 1) Delete associations not in the provided list
    if (uniqueChurchIds.length > 0) {
      await db.delete(churchDistricts)
        .where(and(
          eq(churchDistricts.districtId, districtId),
          notInArray(churchDistricts.churchId, uniqueChurchIds)
        ))
    } else {
      // If empty provided, remove all existing
      await db.delete(churchDistricts).where(eq(churchDistricts.districtId, districtId))
    }

    // 2) Insert missing associations (ignore duplicates)
    if (uniqueChurchIds.length > 0) {
      await db.insert(churchDistricts)
        .values(uniqueChurchIds.map(cid => ({ districtId, churchId: cid })))
        .onDuplicateKeyUpdate({ set: { updatedAt: sql`CURRENT_TIMESTAMP` } })
    }

    return NextResponse.json({ message: 'Iglesias asignadas correctamente' }, { status: HTTP_STATUS.OK })
  } catch (e) {
    return NextResponse.json({ error: 'Error interno', details: e instanceof Error ? e.message : 'Unknown error' }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}