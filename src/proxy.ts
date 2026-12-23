import { withAuth, type NextRequestWithAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"
import { locales, defaultLocale } from "@/config/i18n"

const guestOnlyRoutes = [
  "/login",
  "/two-factor",
  "/forgot-password",
  "/validate-code",
  "/reset-password",
]

function isGuestRoute(pathnameWithoutLocale: string): boolean {
  return guestOnlyRoutes.includes(pathnameWithoutLocale)
}

function getSafeCallbackUrl(
  callbackUrl: string | null,
  requestUrl: string,
  locale: string
): string | null {
  if (!callbackUrl) return null

  try {
    const base = new URL(requestUrl)
    const target = new URL(callbackUrl, base.origin)

    // Reject external origins
    if (target.origin !== base.origin) return null

    // Reject protocol-relative URLs (e.g. //evil.com)
    if (callbackUrl.startsWith("//")) return null

    // Check if target is a guest route (prevent redirect loop)
    const targetPath = target.pathname
    const targetWithoutLocale =
      targetPath.replace(new RegExp(`^/(?:${locales.join("|")})`), "") || "/"

    if (isGuestRoute(targetWithoutLocale) || (targetWithoutLocale === "/" && !target.search)) {
      return null
    }

    return `${target.pathname}${target.search}`
  } catch {
    return null
  }
}

export const proxy = withAuth(
  async function middleware(req: NextRequestWithAuth) {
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

    // 4. Skip API routes
    if (pathname.startsWith("/api/")) {
      const response = NextResponse.next()
      response.headers.set("x-next-locale", locale)
      return response
    }

    // 5. Always-public routes (setup, register forms, daily-verse token links, public news)
    if (
      pathnameWithoutLocale === "/setup" ||
      pathnameWithoutLocale === "/noticias" ||
      pathnameWithoutLocale.startsWith("/noticias/") ||
      pathnameWithoutLocale.startsWith("/register") ||
      pathnameWithoutLocale.startsWith("/daily-verse/")
    ) {
      const response = NextResponse.next()
      response.headers.set("x-next-locale", locale)
      return response
    }

    const token = req.nextauth.token
    const isAuthenticated = Boolean(token && token.is_active)

    // 6. Guest-only routes (login, forgot-password, reset-password, validate-code)
    if (isGuestRoute(pathnameWithoutLocale)) {
      if (isAuthenticated && token) {
        // Authenticated users are not allowed back to login/guest routes
        if (token.request_new_password) {
          return NextResponse.redirect(new URL(`/${locale}/change-password`, req.url))
        }

        const callbackParam = req.nextUrl.searchParams.get("callbackUrl")
        const safeUrl = getSafeCallbackUrl(callbackParam, req.url, locale)
        return NextResponse.redirect(new URL(safeUrl ?? `/${locale}/dashboard`, req.url))
      }

      const response = NextResponse.next()
      response.headers.set("x-next-locale", locale)
      return response
    }

    // 7. Root locale route (e.g. /es or /en)
    if (pathnameWithoutLocale === "/") {
      if (isAuthenticated && token) {
        if (token.request_new_password) {
          return NextResponse.redirect(new URL(`/${locale}/change-password`, req.url))
        }
        return NextResponse.redirect(new URL(`/${locale}/dashboard`, req.url))
      }
      return NextResponse.redirect(new URL(`/${locale}/login`, req.url))
    }

    // 8. Protected routes: check authentication
    if (!isAuthenticated || !token) {
      const redirectUrl = new URL(`/${locale}/login`, req.url)
      const currentFullUrl = `${req.nextUrl.pathname}${req.nextUrl.search}`
      if (currentFullUrl && !currentFullUrl.includes("/login") && !currentFullUrl.includes("/logout")) {
        redirectUrl.searchParams.set("callbackUrl", currentFullUrl)
      }
      return NextResponse.redirect(redirectUrl)
    }

    // 9. Password change enforcement
    if (token.request_new_password && pathnameWithoutLocale !== "/change-password") {
      return NextResponse.redirect(new URL(`/${locale}/change-password`, req.url))
    }

    if (!token.request_new_password && pathnameWithoutLocale === "/change-password") {
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, req.url))
    }

    const response = NextResponse.next()
    response.headers.set("x-next-locale", locale)
    return response
  },
  {
    callbacks: {
      authorized: () => true,
    },
  }
)

export const config = {
  matcher: [
    "/",
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}
