import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"

// Configuración de rutas y permisos
const routePermissions: Record<string, string[]> = {
  "/dashboard": ["dashboard.read"],
  "/users": ["users.read"],
  "/members": ["members.read"],
  "/teams": ["teams.read"],
  "/events": ["events.read"],
  "/finances": ["finances.read"],
  "/news": ["news.read"],
  "/posts": ["posts.read"],
  "/conferences": ["conferences.read"],
  "/library": ["library.read"],
  "/attendance": ["attendance.read"],
  "/notifications": ["notifications.read"],
  "/volunteering": ["volunteering.read"],
  "/pastoral-agenda": ["pastoral-agenda.read"],
  "/spiritual-tracking": ["spiritual-tracking.read"],
  "/roles": ["roles.read"],
  "/settings": ["settings.read"],
  "/profile": [], // Accesible para todos los usuarios autenticados
}

// Rutas que requieren autenticación pero no permisos específicos
const publicAuthRoutes = ["/profile"]

// Rutas completamente públicas
const publicRoutes = ["/", "/login", "/register", "/forgot-password"]

// Rutas de API públicas
const publicApiRoutes = ["/api/auth/login", "/api/auth/register"]

// Rutas de API protegidas
const protectedApiRoutes = ["/api/users", "/api/members", "/api/events", "/api/finances"]

// Roles y sus permisos (mock data - en producción vendría de la base de datos)
const rolePermissions: Record<string, string[]> = {
  admin: ["*"], // Todos los permisos
  pastor: [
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
  "worship-leader": [
    "dashboard.read",
    "events.read",
    "events.write",
    "teams.read",
    "teams.write",
    "members.read",
    "library.read",
  ],
  member: ["dashboard.read", "events.read", "news.read", "posts.read", "library.read"],
  visitor: ["dashboard.read", "events.read", "news.read"],
}

interface TokenPayload {
  userId: string
  email: string
  roleId: string
  permissions: string[]
  exp: number
  iat: number
  status: string // Agregar estado del usuario
}

// Función para verificar el token JWT
async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback-secret-key-for-development")
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as TokenPayload
  } catch (error) {
    console.error("Token verification failed:", error)
    return null
  }
}

// Función para obtener permisos del usuario
function getUserPermissions(roleId: string, additionalPermissions: string[] = []): string[] {
  const rolePerms = rolePermissions[roleId] || []
  if (rolePerms.includes("*")) {
    return ["*"]
  }
  return [...new Set([...rolePerms, ...additionalPermissions])]
}

// Función para verificar si el usuario tiene permisos
function hasPermission(userPermissions: string[], requiredPermissions: string[]): boolean {
  if (userPermissions.includes("*")) return true
  if (requiredPermissions.length === 0) return true
  return requiredPermissions.some((permission) => userPermissions.includes(permission))
}

// Función para crear respuesta de redirección con mensaje
function createRedirectResponse(url: string, request: NextRequest, reason?: string) {
  const response = NextResponse.redirect(new URL(url, request.url))
  if (reason) {
    response.cookies.set("auth-error", reason, {
      httpOnly: false,
      maxAge: 60, // 1 minuto
      path: "/",
    })
  }
  return response
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  console.log("🛡️ Middleware checking:", pathname)

  // Permitir archivos estáticos y recursos
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/_next/") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next()
  }

  // Permitir rutas completamente públicas
  if (publicRoutes.includes(pathname)) {
    console.log("✅ Public route allowed:", pathname)
    return NextResponse.next()
  }

  // Permitir APIs públicas
  if (publicApiRoutes.some((route) => pathname.startsWith(route))) {
    console.log("✅ Public API route allowed:", pathname)
    return NextResponse.next()
  }

  // Para /api/auth/me, permitir sin middleware para debugging
  if (pathname === "/api/auth/me") {
    console.log("✅ /me API allowed for debugging")
    return NextResponse.next()
  }

  // Obtener token de las cookies
  const token = request.cookies.get("auth-token")?.value

  console.log("🍪 Token in middleware:", token ? "EXISTS" : "NOT_FOUND")

  // Si no hay token, redirigir a login
  if (!token) {
    console.log("❌ No token found, redirecting to login")

    if (pathname.startsWith("/api/")) {
      return new NextResponse(JSON.stringify({ error: "No token provided", code: "NO_TOKEN" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      })
    }

    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Si tiene token y está en login, redirigir al dashboard
  if (token && pathname === "/login") {
    console.log("✅ Has token, redirecting to dashboard")
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Verificar el token
  const payload = await verifyToken(token)
  if (!payload) {
    console.log("❌ Invalid token, redirecting to login")

    if (pathname.startsWith("/api/")) {
      return new NextResponse(JSON.stringify({ error: "Invalid token", code: "INVALID_TOKEN" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      })
    }

    // Limpiar cookie inválida
    const response = NextResponse.redirect(new URL("/login", request.url))
    response.cookies.delete("auth-token")
    return response
  }

  console.log("✅ Valid token for user:", payload.email)

  // Verificar estado del usuario
  if (payload.status !== "active") {
    const message = payload.status === "pending" ? "Tu cuenta está pendiente de activación" : "Tu cuenta está inactiva"

    if (pathname.startsWith("/api/")) {
      return new NextResponse(JSON.stringify({ error: message, code: "ACCOUNT_INACTIVE" }), {
        status: 403,
        headers: { "content-type": "application/json" },
      })
    }

    // Limpiar cookie de usuario inactivo
    const response = createRedirectResponse("/login", request, message)
    response.cookies.delete("auth-token")
    return response
  }

  // Obtener permisos del usuario
  const userPermissions = getUserPermissions(payload.roleId, payload.permissions)

  // Verificar permisos para rutas de dashboard
  if (pathname.startsWith("/dashboard") || routePermissions[pathname]) {
    const requiredPermissions = routePermissions[pathname] || []

    if (!hasPermission(userPermissions, requiredPermissions)) {
      if (pathname.startsWith("/api/")) {
        return new NextResponse(
          JSON.stringify({
            error: "No tienes permisos para acceder a este recurso",
            code: "INSUFFICIENT_PERMISSIONS",
            required: requiredPermissions,
            current: userPermissions.filter((p) => p !== "*"),
          }),
          { status: 403, headers: { "content-type": "application/json" } },
        )
      }
      return createRedirectResponse("/access-denied", request, "No tienes permisos para acceder a esta página")
    }
  }

  // Verificar permisos para rutas de API protegidas
  if (pathname.startsWith("/api/") && protectedApiRoutes.some((route) => pathname.startsWith(route))) {
    const method = request.method.toLowerCase()
    const resource = pathname.split("/")[2] // Extraer recurso de /api/resource/...

    // Determinar permisos requeridos basados en el método HTTP
    let requiredPermissions: string[] = []
    if (method === "get") {
      requiredPermissions = [`${resource}.read`]
    } else if (["post", "put", "patch", "delete"].includes(method)) {
      requiredPermissions = [`${resource}.write`]
    }

    if (!hasPermission(userPermissions, requiredPermissions)) {
      return new NextResponse(
        JSON.stringify({
          error: "No tienes permisos para realizar esta acción",
          code: "INSUFFICIENT_PERMISSIONS",
          required: requiredPermissions,
          method: method.toUpperCase(),
          resource,
        }),
        { status: 403, headers: { "content-type": "application/json" } },
      )
    }
  }

  // Agregar información del usuario a los headers
  const response = NextResponse.next()
  response.headers.set("x-user-id", payload.userId)
  response.headers.set("x-user-email", payload.email)
  response.headers.set("x-user-role", payload.roleId)
  response.headers.set("x-user-permissions", JSON.stringify(payload.permissions))

  return response
}

// Configurar qué rutas debe procesar el middleware
export const config = {
  matcher: [
    /*
     * Coincidir con todas las rutas excepto archivos estáticos
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.).*)",
  ],
}
