import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {db} from "@/drizzle/db";
import {eq} from "drizzle-orm";
import {HTTP_STATUS} from "@/lib/http-status";
import {userChurches} from "@/drizzle/schema/userChurches";
import {UserService as service} from "@/services/userService"


export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  // Handle optional multi-church assignments
  const churchIds = Array.isArray((body as any).churchIds) ? Array.from(new Set((body as any).churchIds)) : []

  await db.transaction(async (tx) => {
    await tx.delete(userChurches).where(eq(userChurches.userId, body.id))
    await tx.insert(userChurches).values(churchIds.map((cid) => ({userId: body.id, churchId: cid})) as any)
  })

  return NextResponse.json({
    message: "Iglesias asignados correctamente"
  })


}