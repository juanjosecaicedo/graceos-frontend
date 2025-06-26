import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

// Datos de prueba hardcodeados - CREDENCIALES SIMPLES
const mockUsers = [
  {
    id: "1",
    email: "admin@iglesia.com",
    password: "admin123", // Contraseña en texto plano para simplificar
    firstName: "Admin",
    lastName: "Sistema",
    phone: "+1234567890",
    status: "active",
    roleId: "admin",
    role: {
      id: "admin",
      name: "Administrador",
    },
    permissions: ["*"], // Todos los permisos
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
    password: "member123",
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

export async function POST(request: NextRequest) {
  try {
    console.log("🔐 Login API called")

    const body = await request.json()
    const { email, password } = body

    console.log("📧 Email:", email)
    console.log("🔑 Password:", password)

    if (!email || !password) {
      console.log("❌ Missing email or password")
      return NextResponse.json({ error: "Email y contraseña son requeridos" }, { status: 400 })
    }

    // Buscar usuario en datos mock
    const user = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase())

    if (!user) {
      console.log("❌ User not found")
      console.log(
        "📋 Available users:",
        mockUsers.map((u) => u.email),
      )
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    console.log("✅ User found:", user.firstName, user.lastName)

    // Verificar contraseña (comparación directa)
    if (user.password !== password) {
      console.log("❌ Invalid password")
      console.log("Expected:", user.password, "Got:", password)
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    console.log("✅ Password correct")

    // Verificar estado del usuario
    if (user.status !== "active") {
      console.log("❌ User not active:", user.status)
      return NextResponse.json({ error: "Tu cuenta no está activa" }, { status: 403 })
    }

    // Crear token JWT
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      roleId: user.roleId,
      permissions: user.permissions,
    }

    console.log("🎯 Creating token with payload:", tokenPayload)

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET || "fallback-secret-key-for-development", {
      expiresIn: "24h",
    })

    console.log("✅ Token created")

    // Crear respuesta
    const responseData = {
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
    }

    console.log("📤 Sending response:", responseData)

    const response = NextResponse.json(responseData)

    // Configurar cookie
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60, // 24 horas
      path: "/",
    })

    console.log("🍪 Cookie set")
    console.log("🎉 Login successful for:", email)

    return response
  } catch (error) {
    console.error("💥 Login error:", error)
    return NextResponse.json(
      {
        error: "Error interno del servidor",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
