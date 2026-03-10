import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"
import type { TokenPayload } from "@/services/authService" // Importamos el tipo del payload
const publicRoutes = ["/", "/login", "/forgot-password", "/setup"]
const publicApiRoutes = ["/api/auth/login", "/api/setup"]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key-for-development"

  if (
    publicRoutes.includes(pathname) ||
    publicApiRoutes.some((route) => pathname.startsWith(route)) ||
    pathname.startsWith("/_next/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  if (!pathname.startsWith("/api/") && pathname !== "/setup") {
    const setupCompleted = request.cookies.get("setup-completed")?.value === "true"

    if (!setupCompleted) {
      try {
        const statusRes = await fetch(`${request.nextUrl.origin}/api/setup/status`, {
          next: { revalidate: 3600 }
        })
        const { isConfigured } = await statusRes.json()

        if (!isConfigured) {
          return NextResponse.redirect(new URL("/setup", request.url))
        } else {
          const response = NextResponse.next()
          response.cookies.set("setup-completed", "true", {
            maxAge: 60 * 60 * 24 * 365,
            path: '/'
          })
          return response
        }
      } catch (error) {
        console.error("Error checking setup status in middleware:", error)
      }
    }
  }

  const token = request.cookies.get("auth-token")?.value
  if (token && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  if (!token) {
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
  } catch (error) {
    const response = NextResponse.redirect(new URL("/login", request.url))
    response.cookies.delete("auth-token")
    return response
  }

  if (payload.status !== "activo") {
    const response = NextResponse.redirect(new URL("/login", request.url))
    response.cookies.delete("auth-token")
    return response
  }

  if (payload.requestNewPassword && pathname !== "/change-password") {
    return NextResponse.redirect(new URL("/change-password", request.url))
  }

  return NextResponse.next()
}

// Configuración del Matcher (sin cambios)
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}