import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { locales, defaultLocale } from "@/config/i18n"

export const proxy = auth(async (req) => {
  const { pathname } = req.nextUrl

  // 1. Handle root path immediately
  if (pathname === "/") {
    try {
      const statusRes = await fetch(`${req.nextUrl.origin}/api/setup/status`, {
        next: { revalidate: 3600 },
      })
      const { language } = await statusRes.json()
      const targetLocale = (locales as readonly string[]).includes(language) ? language : defaultLocale
      return NextResponse.redirect(new URL(`/${targetLocale}`, req.url))
    } catch {
      return NextResponse.redirect(new URL(`/${defaultLocale}`, req.url))
    }
  }

  // 2. Skip internal and static files
  if (pathname.startsWith("/_next/") || pathname.includes(".")) {
    return NextResponse.next()
  }

  // 3. Get locale and validate
  const segments = pathname.split("/")
  const locale = segments[1]
  const isValidLocale = (locales as readonly string[]).includes(locale)

  if (!isValidLocale) {
    let targetLocale = defaultLocale
    try {
      const statusRes = await fetch(`${req.nextUrl.origin}/api/setup/status`, {
        next: { revalidate: 3600 },
      })
      const { language } = await statusRes.json()
      if ((locales as readonly string[]).includes(language)) {
        targetLocale = language
      }
    } catch {
      // fallback to defaultLocale
    }
    const redirectUrl = new URL(`/${targetLocale}${pathname}`, req.url)
    // Preserve query params (e.g. ?id=... for folder navigation)
    redirectUrl.search = req.nextUrl.search
    return NextResponse.redirect(redirectUrl)
  }

  // Adjust pathname for route checks (remove locale prefix)
  const pathnameWithoutLocale = pathname.replace(new RegExp(`^/${locale}`), "") || "/"

  const publicRoutes = [
    "/",
    "/login",
    "/forgot-password",
    "/validate-code",
    "/reset-password",
    "/setup",
    "/register/member",
    "/register/appointments"
  ]

  if (
    publicRoutes.includes(pathnameWithoutLocale) ||
    pathnameWithoutLocale.startsWith("/register") ||
    pathname.startsWith("/api/")
  ) {
    const response = NextResponse.next()
    response.headers.set("x-next-locale", locale)
    return response
  }

  /*if (!pathname.startsWith("/api/")) {
    const setupCompleted = req.cookies.get("setup-completed")?.value === "true"

    if (!setupCompleted) {
      try {
        const statusRes = await fetch(`${req.nextUrl.origin}/api/setup/status`, {
          next: { revalidate: 3600 },
        })
        const { isConfigured } = await statusRes.json()

        if (!isConfigured) {
          return NextResponse.redirect(new URL(`/${locale}/setup`, req.url))
        }

        const response = NextResponse.next()
        response.cookies.set("setup-completed", "true", {
          maxAge: 60 * 60 * 24 * 365,
          path: "/",
        })
        response.headers.set("x-next-locale", locale)
        return response
      } catch {
        // continue if setup check fails
      }
    }
  }*/

  const session = req.auth

  if (!session?.user) {
    return NextResponse.redirect(new URL(`/${locale}/login`, req.url))
  }

  if (!session.user.is_active) {
    return NextResponse.redirect(new URL(`/${locale}/login`, req.url))
  }

  if (session.user.request_new_password && pathnameWithoutLocale !== "/change-password") {
    return NextResponse.redirect(new URL(`/${locale}/change-password`, req.url))
  }

  const response = NextResponse.next()
  response.headers.set("x-next-locale", locale)
  return response
})

export const config = {
  matcher: [
    "/",
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}
