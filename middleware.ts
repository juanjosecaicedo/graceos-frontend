import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"
import type { TokenPayload } from "@/services/authService" // Importamos el tipo del payload
const publicRoutes = ["/", "/login", "/forgot-password", "/setup"]
const publicApiRoutes = ["/api/auth/login", "/api/setup"]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key-for-development"

  console.log("🛡️ Lightweight Middleware checking:", pathname)

  // Permitir rutas públicas y archivos estáticos
  if (
    publicRoutes.includes(pathname) ||
    publicApiRoutes.some((route) => pathname.startsWith(route)) ||
    pathname.startsWith("/_next/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  // --- Setup Wizard Check ---
  // Skip check for API routes and the setup page itself to avoid loops
  if (!pathname.startsWith("/api/") && pathname !== "/setup") {
    const setupCompleted = request.cookies.get("setup-completed")?.value === "true"

    if (!setupCompleted) {
      try {
        // We use an internal fetch to check setup status
        // Note: nextUrl.origin is used to ensure we hit the correct host
        const statusRes = await fetch(`${request.nextUrl.origin}/api/setup/status`, {
          next: { revalidate: 3600 } // Cache for 1 hour to avoid excessive DB hits
        })
        const { isConfigured } = await statusRes.json()

        if (!isConfigured) {
          console.log("🚀 Redireccionando a setup wizard...")
          return NextResponse.redirect(new URL("/setup", request.url))
        } else {
          // Cache the configured state in a cookie to skip this check in future requests
          const response = NextResponse.next()
          response.cookies.set("setup-completed", "true", {
            maxAge: 60 * 60 * 24 * 365, // 1 year
            path: '/'
          })
          return response
        }
      } catch (error) {
        console.error("Error checking setup status in middleware:", error)
      }
    }
  }

  // Obtener token de las cookies
  const token = request.cookies.get("auth-token")?.value
  // Si el usuario tiene token y está en la página de login, redirigir al dashboard
  if (token && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Si no hay token, redirigir a login
  if (!token) {
    console.log("❌ No token, redirecting to login")
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }
    return NextResponse.redirect(new URL("/login", request.url))
  }

  let payload: TokenPayload
  try {
    const secret = new TextEncoder().encode(JWT_SECRET)
    const { payload: verified } = await jwtVerify(token, secret)
    payload = verified as unknown as TokenPayload
    console.log("✅ Token signature is valid for user:", payload.email)
  } catch (error) {
    console.log("❌ Invalid token (expired or bad signature), redirecting to login")
    const response = NextResponse.redirect(new URL("/login", request.url))
    // Limpiamos la cookie inválida
    response.cookies.delete("auth-token")
    console.error("Error verifying token:", error)
    return response
  }

  // --- A partir de aquí, confiamos en el payload del token ---

  // Verificar estado del usuario desde el payload
  if (payload.status !== "activo") {
    console.log("❌ Account not active, redirecting to login")
    const response = NextResponse.redirect(new URL("/login", request.url))
    response.cookies.delete("auth-token")
    return response
  }

  // Verificar si necesita cambiar la contraseña desde el payload
  if (payload.requestNewPassword && pathname !== "/change-password") {
    console.log("⚠️ Password change required, redirecting")
    return NextResponse.redirect(new URL("/change-password", request.url))
  }

  // Si todo está bien, la petición continúa.
  console.log("✅ Access granted")
  return NextResponse.next()
}

// Configuración del Matcher (sin cambios)
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}