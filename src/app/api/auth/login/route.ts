import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

// Datos de prueba hardcodeados
const mockUsers = [
  {
    id: "1",
    email: "admin@iglesia.com",
    password: "admin123",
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
    password: "password123",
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
    password: "member123",
    firstName: "María",
    lastName: "González",
    phone: "+1234567892",
    status: "active",
    roleId: "member",
    permissions: ["dashboard.read", "events.read", "news.read", "posts.read"],
  },
]

export async function POST(request: NextRequest) {
  try {
    console.log("🔐 Login API called")

    const body = await request.json()
    const { email, password } = body

    console.log("📧 Login attempt for:", email)
    console.log("🔑 Password provided:", password)

    // Buscar usuario
    const user = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase())

    if (!user) {
      console.log("❌ User not found")
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    console.log("✅ User found:", user.firstName, user.lastName)

    // Verificar contraseña
    if (user.password !== password) {
      console.log("❌ Invalid password")
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    console.log("✅ Password valid")

    // Crear token JWT
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      roleId: user.roleId,
      permissions: user.permissions,
      status: user.status,
    }

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET || "fallback-secret-key-for-development", {
      expiresIn: "24h",
    })

    console.log("🎯 Token created successfully")

    // Crear respuesta con cookie
    const response = NextResponse.json({
      success: true,
      message: "Login exitoso",
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roleId: user.roleId,
        status: user.status,
        permissions: user.permissions,
      },
    })

    // Configurar cookie con múltiples opciones para asegurar compatibilidad
    response.cookies.set({
      name: "auth-token",
      value: token,
      httpOnly: true,
      secure: false, // Para desarrollo local
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 horas
      path: "/",
    })

    // También agregar header para debugging
    response.headers.set("X-Auth-Token", token)

    console.log("🎉 Login successful for:", user.email)
    console.log("🍪 Cookie set with token")

    return response
  } catch (error) {
    console.error("💥 Login error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
