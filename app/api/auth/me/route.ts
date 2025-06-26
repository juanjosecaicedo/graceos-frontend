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
    role: {
      id: "admin",
      name: "Administrador",
    },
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
    role: {
      id: "pastor",
      name: "Pastor",
    },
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
    role: {
      id: "member",
      name: "Miembro",
    },
    permissions: ["dashboard.read", "events.read", "news.read", "posts.read"],
  },
]

export async function GET(request: NextRequest) {
  try {
    console.log("👤 /me API called")

    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      console.log("❌ No token in /me")
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    console.log("🎫 Token found in /me")

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret-key-for-development") as any

    console.log("✅ Token decoded:", decoded)

    // Buscar usuario en datos mock
    const user = mockUsers.find((u) => u.id === decoded.userId)

    if (!user) {
      console.log("❌ User not found in /me")
      return NextResponse.json({ error: "User not found" }, { status: 404 })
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
        role: user.role,
        permissions: user.permissions,
      },
    })
  } catch (error) {
    console.error("💥 /me error:", error)
    return NextResponse.json({ error: "Invalid token" }, { status: 401 })
  }
}
