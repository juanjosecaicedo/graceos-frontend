import { auth } from "@/auth"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await auth()

  if (!session?.user) {
    return NextResponse.json({ error: "No autenticado", code: "NO_SESSION" }, { status: 401 })
  }

  const { user } = session

  return NextResponse.json({
    user: {
      id: user.userId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      roleId: user.roleId,
      requestNewPassword: user.requestNewPassword,
      color: user.color,
      isGlobal: user.isGlobal,
      churchIds: user.churchIds ?? [],
      phone: user.phone,
      role: user.role,
      permissions: user.permissions ?? [],
      additionalPermissions: user.permissions ?? [],
    },
  })
}
