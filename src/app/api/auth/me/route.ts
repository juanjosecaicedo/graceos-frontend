import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

// Mismos datos mock que en login
const mockUsers = [
  {
    id: "1",
    email: "admin@iglesia.com",
    firstName: "Admin",
    lastName: "Sistema",
    phone: "+1234567890",
    status: "active",
    roleId: "admin",
    permissions: ["*"],
  },
  {
    id: "2",
    email: "pastor@iglesia.com",
    firstName: "Juan",
    lastName: "Pastor",
    phone: "+1234567891",
    status: "active",
    roleId: "pastor",
    permissions: [
      "dashboard.read",
      "members.read",
      "members.write",
      "events.read",
      "events.write",
      "posts.read",
      "posts.write",
    ],
  },
  {
    id: "3",
    email: "maria@iglesia.com",
    firstName: "María",
    lastName: "González",
    phone: "+1234567892",
    status: "active",
    roleId: "member",
    permissions: ["dashboard.read", "events.read", "news.read", "posts.read"],
  },
]

export async function GET(request: NextRequest) {
  try {
    console.log("👤 /me API called")

    // Intentar obtener token de múltiples fuentes
    const cookieToken = request.cookies.get("auth-token")?.value
    const headerToken = request.headers.get("authorization")?.replace("Bearer ", "")
    const xAuthToken = request.headers.get("x-auth-token")

    const token = cookieToken || headerToken || xAuthToken

    console.log("🍪 Cookie token:", cookieToken ? "EXISTS" : "NOT_FOUND")
    console.log("📋 Header token:", headerToken ? "EXISTS" : "NOT_FOUND")
    console.log("🎫 X-Auth token:", xAuthToken ? "EXISTS" : "NOT_FOUND")
    console.log("🔍 Using token:", token ? "EXISTS" : "NOT_FOUND")

    if (!token) {
      console.log("❌ No token found anywhere")
      return NextResponse.json({ error: "No token provided", debug: "No token in cookies or headers" }, { status: 401 })
    }

    console.log("🎫 Token found, verifying...")

    // Verificar token
    let decoded: any
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret-key-for-development")
      console.log("✅ Token decoded successfully:", decoded.email)
    } catch (jwtError) {
      console.log("❌ JWT verification failed:", jwtError)
      return NextResponse.json({ error: "Invalid token", debug: "JWT verification failed" }, { status: 401 })
    }

    // Buscar usuario en datos mock
    const user = mockUsers.find((u) => u.id === decoded.userId)

    if (!user) {
      console.log("❌ User not found in mock data")
      return NextResponse.json({ error: "User not found", debug: "User not in mock data" }, { status: 404 })
    }

    console.log("✅ User found in /me:", user.email)

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        status: user.status,
        roleId: user.roleId,
        permissions: user.permissions,
      },
    })
  } catch (error) {
    console.error("💥 /me error:", error)
    return NextResponse.json({ error: "Internal server error", debug: error.message }, { status: 500 })
  }
}
