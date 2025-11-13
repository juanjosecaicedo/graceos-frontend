import {type NextRequest, NextResponse} from "next/server"
import bcrypt from "bcrypt"
import {UserService as service} from "@/services/userService";
import {userSchema} from "@/lib/validations";
import {HTTP_STATUS} from "@/lib/http-status";
import {requireApiAccess} from "@/lib/permissionManager";
import {db} from "@/drizzle/db";
import {churches, userChurches} from "@/drizzle/schema";
import {inArray, eq} from "drizzle-orm";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "USERS");
  if (!auth.ok) return auth.response;

  const {id: ID} = await params;
  const id = Number.parseInt(ID)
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

    const user = await service.update(Number.parseInt(id), formattedData, {request, userId: (auth as any).userId})


    return NextResponse.json(user[0], {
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

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "USERS");

  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  const id = Number.parseInt(ID)
  try {
    const result = await service.destroy(id, {request, userId: (auth as any).userId})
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
