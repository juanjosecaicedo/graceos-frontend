import NextAuth from "next-auth"
import { authConfig } from "./src/auth.config"
import { NextResponse } from "next/server"

const { auth } = NextAuth(authConfig)

const publicRoutes = ["/", "/login", "/forgot-password", "/reset-password", "/setup"]

export default auth(async (req) => {
  const { pathname } = req.nextUrl

  if (
    publicRoutes.includes(pathname) ||
    pathname.startsWith("/_next/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  if (!pathname.startsWith("/api/")) {
    const setupCompleted = req.cookies.get("setup-completed")?.value === "true"

    if (!setupCompleted) {
      try {
        const statusRes = await fetch(`${req.nextUrl.origin}/api/setup/status`, {
          next: { revalidate: 3600 },
        })
        const { isConfigured } = await statusRes.json()

        if (!isConfigured) {
          return NextResponse.redirect(new URL("/setup", req.url))
        }

        const response = NextResponse.next()
        response.cookies.set("setup-completed", "true", {
          maxAge: 60 * 60 * 24 * 365,
          path: "/",
        })
        return response
      } catch {
        // continue if setup check fails
      }
    }
  }

  const session = req.auth

  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  if (session.user.status !== "activo") {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  if (session.user.requestNewPassword && pathname !== "/change-password") {
    return NextResponse.redirect(new URL("/change-password", req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
