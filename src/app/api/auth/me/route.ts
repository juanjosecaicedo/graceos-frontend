import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/services/authService"

export async function GET(request: NextRequest) {
  try {
    // Get token from multiple sources
    const cookieToken = request.cookies.get("auth-token")?.value
    const headerToken = request.headers.get("authorization")?.replace("Bearer ", "")
    const xAuthToken = request.headers.get("x-auth-token")

    const token = cookieToken || headerToken || xAuthToken

    if (!token) {
      console.log("❌ No token found")
      return NextResponse.json(
        { error: "No token provided", code: "NO_TOKEN" },
        { status: 401 }
      )
    }

    console.log("🎫 Token found, verifying with database...")

    // Verify token and get user data from database
    const user = await AuthService.verifyToken(token)

    if (!user) {
      console.log("❌ Token verification failed")
      return NextResponse.json(
        { error: "Invalid token", code: "INVALID_TOKEN" },
        { status: 401 }
      )
    }

    // Return user data
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        roleId: user.roleId,
        requestNewPassword: user.requestNewPassword,
        color: user.color,
        isGlobal: user.isGlobal,
        churchIds: user.churchIds,
        phone: user.phone,
        role: {
          id: user.role.id,
          name: user.role.name,
          color: user.role.color
        },
        permissions: user.role.permissions
      }
    })

  } catch (error) {
    console.error("💥 /api/auth/me error:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
