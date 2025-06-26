import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/server-auth"

export async function GET() {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    return NextResponse.json({
      user: {
        id: user.userId,
        email: user.email,
        roleId: user.roleId,
        status: user.status,
        permissions: user.permissions,
      },
    })
  } catch (error) {
    console.error("Get user error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
