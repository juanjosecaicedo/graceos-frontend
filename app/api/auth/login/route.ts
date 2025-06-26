import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db/connection"
import { users, roles } from "@/lib/db/schemas"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Iniciar sesión
 *     description: Autentica un usuario y devuelve un token JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             email: "admin@iglesia.com"
 *             password: "admin123"
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Credenciales inválidas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Cuenta inactiva o pendiente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email y contraseña son requeridos" }, { status: 400 })
    }

    console.log("Attempting login for:", email)

    // Find user with role information
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        password: users.password,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        status: users.status,
        roleId: users.roleId,
        roleName: roles.name,
        rolePermissions: roles.permissions,
        additionalPermissions: users.additionalPermissions,
      })
      .from(users)
      .leftJoin(roles, eq(users.roleId, roles.id))
      .where(eq(users.email, email))
      .limit(1)

    console.log("User found:", user ? "Yes" : "No")

    if (!user) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password)
    console.log("Password valid:", isValidPassword)

    if (!isValidPassword) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    // Check user status
    if (user.status !== "active") {
      let message = "Tu cuenta no está activa"
      if (user.status === "pending") {
        message = "Tu cuenta está pendiente de activación. Contacta al administrador."
      } else if (user.status === "inactive") {
        message = "Tu cuenta ha sido desactivada. Contacta al administrador."
      }

      return NextResponse.json({ error: message }, { status: 403 })
    }

    // Combine permissions
    const rolePermissions = user.rolePermissions || []
    const additionalPermissions = user.additionalPermissions || []
    const allPermissions = [...new Set([...rolePermissions, ...additionalPermissions])]

    // Create JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        roleId: user.roleId,
        permissions: allPermissions,
        status: user.status,
      },
      process.env.JWT_SECRET || "fallback-secret-key",
      { expiresIn: "24h" },
    )

    console.log("Token created successfully")

    // Create response
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        status: user.status,
        roleId: user.roleId,
        role: {
          id: user.roleId,
          name: user.roleName,
        },
        permissions: allPermissions,
      },
    })

    // Set HTTP-only cookie
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60, // 24 hours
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
