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
      "conferences.read",
      "conferences.write",
      "spiritual-tracking.read",
      "spiritual-tracking.write",
      "pastoral-agenda.read",
      "pastoral-agenda.write",
      "teams.read",
      "news.read",
      "news.write",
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
    permissions: ["dashboard.read", "events.read", "news.read", "posts.read", "library.read"],
  },
  {
    id: "4",
    email: "lider@iglesia.com",
    firstName: "Carlos",
    lastName: "Líder",
    phone: "+1234567893",
    status: "active",
    roleId: "worship-leader",
    role: {
      id: "worship-leader",
      name: "Líder de Alabanza",
    },
    permissions: [
      "dashboard.read",
      "events.read",
      "events.write",
      "teams.read",
      "teams.write",
      "members.read",
      "library.read",
    ],
  },
]

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret-key-for-development") as any

    // Buscar usuario en datos mock
    const user = mockUsers.find((u) => u.id === decoded.userId)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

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
    console.error("Auth verification error:", error)
    return NextResponse.json({ error: "Invalid token" }, { status: 401 })
  }
}
