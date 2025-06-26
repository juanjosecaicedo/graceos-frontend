import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

// Datos de prueba hardcodeados
const mockUsers = [
  {
    id: "1",
    email: "admin@iglesia.com",
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // admin123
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
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password123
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
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // member123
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
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // leader123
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

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email y contraseña son requeridos" }, { status: 400 })
    }

    console.log("🔐 Attempting login for:", email)

    // Buscar usuario en datos mock
    const user = mockUsers.find((u) => u.email === email)

    if (!user) {
      console.log("❌ User not found")
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    console.log("✅ User found:", user.firstName, user.lastName)

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.password)
    console.log("🔑 Password valid:", isValidPassword)

    if (!isValidPassword) {
      console.log("❌ Invalid password")
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    // Verificar estado del usuario
    if (user.status !== "active") {
      console.log("❌ User not active:", user.status)
      let message = "Tu cuenta no está activa"
      if (user.status === "pending") {
        message = "Tu cuenta está pendiente de activación. Contacta al administrador."
      } else if (user.status === "inactive") {
        message = "Tu cuenta ha sido desactivada. Contacta al administrador."
      }
      return NextResponse.json({ error: message }, { status: 403 })
    }

    // Crear token JWT
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        roleId: user.roleId,
        permissions: user.permissions,
      },
      process.env.JWT_SECRET || "fallback-secret-key-for-development",
      { expiresIn: "24h" },
    )

    console.log("🎯 Token created successfully")

    // Crear respuesta
    const response = NextResponse.json({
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

    // Configurar cookie
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60, // 24 horas
    })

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
