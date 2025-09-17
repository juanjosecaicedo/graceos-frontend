import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/services/authService"
import { z } from "zod"

// Validation schema for login request
const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida")
})

export async function POST(request: NextRequest) {
  try {
    console.log("🔐 Login API called")

    const body = await request.json()

    // Validate request body
    const validation = loginSchema.safeParse(body)
    if (!validation.success) {
      console.log("❌ Invalid request data:", validation.error.errors)
      return NextResponse.json(
        { 
          error: "Datos inválidos", 
          details: validation.error.errors 
        },
        { status: 400 }
      )
    }

    const { email, password } = validation.data
    console.log("📧 Login attempt for:", email)

    // Attempt to authenticate user with real database
    const authResult = await AuthService.login({ email, password })


    if (!authResult) {
      console.log("❌ Authentication failed")
      return NextResponse.json(
        { error: "Credenciales inválidas" },
        { status: 401 }
      )
    }

    const { user, token } = authResult
    // Check if user account is active
    if (user.status !== "activo") {
      const message = user.status === "pendiente"
        ? "Tu cuenta está pendiente de activación" 
        : "Tu cuenta está inactiva"

      console.log("❌ Account inactive:", user.status)
      return NextResponse.json(
        { error: message, code: "ACCOUNT_INACTIVE" },
        { status: 403 }
      )
    }

    console.log("🎯 Token created successfully")

    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Login exitoso",
      user: {
        id: user.id,
        churchId: user.churchId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        roleId: user.roleId,
        requestNewPassword: user.requestNewPassword,
        color: user.color,
        isGlobal: user.isGlobal,
        role: {
          id: user.role.id,
          name: user.role.name,
          color: user.role.color
        }
      },
      isGlobal: user.isGlobal,
      requestNewPassword: user.requestNewPassword
    })

    // Set HTTP-only cookie with JWT token
    // In production, use SameSite=None and Secure to allow cross-site requests (e.g., different subdomains)
    // Optionally, set cookie domain via AUTH_COOKIE_DOMAIN env (e.g., .mi-dominio.com)
    // Resolve cookie attributes robustly for production behind proxies
    const forwardedProto = request.headers.get("x-forwarded-proto") || ""
    const urlProtocol = (() => {
      try { return new URL(request.url).protocol.replace(":", "") } catch { return "" }
    })()

    // Allow override via env
    const envSecure = process.env.AUTH_COOKIE_SECURE
    let secureCookie: boolean
    if (typeof envSecure === "string") {
      secureCookie = envSecure.toLowerCase() === "true"
    } else if (process.env.NODE_ENV === "production") {
      // Force secure=true by default in production regardless of proxy headers
      secureCookie = true
    } else {
      secureCookie = false
    }

    const sameSiteValue = process.env.NODE_ENV === "production" ? "none" : "lax"
    const cookieDomain = process.env.AUTH_COOKIE_DOMAIN || undefined

    // Ensure browser compatibility: SameSite=None requires Secure
    if (sameSiteValue === "none" && !secureCookie) {
      console.warn("SameSite=None requires Secure; forcing Secure=true")
      secureCookie = true
    }

    console.log("Mode:", process.env.NODE_ENV)
    console.log("ForwardedProto:", forwardedProto)
    console.log("URL protocol:", urlProtocol)
    console.log("Domain:", cookieDomain)
    console.log("SameSite:", sameSiteValue)
    console.log("Secure:", secureCookie)
    console.log("token: ", token)

    response.cookies.set({
      name: "auth-token",
      value: token,
      httpOnly: true,
      secure: secureCookie,
      sameSite: sameSiteValue,
      maxAge: 24 * 60 * 60, // 24 hours
      path: "/",
      domain: cookieDomain
    })

    // Also add header for debugging
    response.headers.set("X-Auth-Token", token)

    if (user.requestNewPassword) {
      console.log("⚠️ User needs to change password")
    }

    return response

  } catch (error) {
    console.error("💥 Login error:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
