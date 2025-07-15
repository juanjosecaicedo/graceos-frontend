// /home/juan-jose/Documentos/administracion-iglesia/middleware.ts
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import * as jwt from "jsonwebtoken"
import type { TokenPayload } from "@/services/authService" // Importamos el tipo del payload
const publicRoutes = ["/", "/login", "/register", "/forgot-password"]
const publicApiRoutes = ["/api/auth/login", "/api/auth/register"]

// Función de ayuda para verificar permisos (sin cambios)
function hasPermission(userPermissions: string[], requiredPermissions: string[]): boolean {
  if (requiredPermissions.length === 0) return true
  if (userPermissions.includes("*")) return true
  return requiredPermissions.some((permission) => userPermissions.includes(permission))
}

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

  // --- CAMBIO CLAVE: Verificación ligera del JWT sin base de datos ---
  let payload: TokenPayload
  try {
    // jwt.verify es síncrono y muy rápido. Solo valida la firma y la expiración.
    payload = jwt.verify(token, JWT_SECRET) as TokenPayload
    console.log("✅ Token signature is valid for user:", payload.email)
  } catch (error) {
    console.log("❌ Invalid token (expired or bad signature), redirecting to login")
    const response = NextResponse.redirect(new URL("/login", request.url))
    // Limpiamos la cookie inválida
    response.cookies.delete("auth-token")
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