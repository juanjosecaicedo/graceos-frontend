import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db/connection"
import { users, roles } from "@/lib/db/schemas"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email y contraseña son requeridos" }, { status: 400 })
    }

    console.log("Attempting login for:", email)

    // Buscar usuario primero
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)

    console.log("User found:", user ? "Yes" : "No")

    if (!user) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.password)
    console.log("Password valid:", isValidPassword)

    if (!isValidPassword) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    // Verificar estado del usuario
    if (user.status !== "active") {
      let message = "Tu cuenta no está activa"
      if (user.status === "pending") {
        message = "Tu cuenta está pendiente de activación. Contacta al administrador."
      } else if (user.status === "inactive") {
        message = "Tu cuenta ha sido desactivada. Contacta al administrador."
      }
      return NextResponse.json({ error: message }, { status: 403 })
    }

    // Buscar rol si existe
    let userRole = null
    if (user.roleId) {
      const [role] = await db.select().from(roles).where(eq(roles.id, user.roleId)).limit(1)
      userRole = role
    }

    // Permisos por defecto
    const permissions = userRole?.permissions || ["dashboard.read"]

    // Crear token JWT
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        roleId: user.roleId,
        permissions: permissions,
      },
      process.env.JWT_SECRET || "fallback-secret-key",
      { expiresIn: "24h" },
    )

    console.log("Token created successfully")

    // Crear respuesta
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        status: user.status,
        role: userRole
          ? {
              id: userRole.id,
              name: userRole.name,
            }
          : null,
        permissions: permissions,
      },
    })

    // Configurar cookie
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60, // 24 horas
    })

    console.log("Login successful for:", email)
    return response
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json(
      {
        error: "Error interno del servidor",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
