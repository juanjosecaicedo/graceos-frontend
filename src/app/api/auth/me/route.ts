import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/services/authService"

export async function GET(request: NextRequest) {
  try {
    console.log("👤 /api/auth/me called")

    // Get token from multiple sources
    const cookieToken = request.cookies.get("auth-token")?.value
    const headerToken = request.headers.get("authorization")?.replace("Bearer ", "")
    const xAuthToken = request.headers.get("x-auth-token")

    const token = cookieToken || headerToken || xAuthToken

    console.log("🍪 Cookie token:", cookieToken ? "EXISTS" : "NOT_FOUND")
    console.log("📋 Header token:", headerToken ? "EXISTS" : "NOT_FOUND")
    console.log("🎫 X-Auth token:", xAuthToken ? "EXISTS" : "NOT_FOUND")
    console.log("🔍 Using token:", token ? "EXISTS" : "NOT_FOUND")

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

    console.log("✅ User authenticated from database:", user.email)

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
