import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    // Crear respuesta
    const response = NextResponse.json({ message: "Logout exitoso" }, { status: 200 })

    const forwardedProto = request.headers.get("x-forwarded-proto") || ""
    const urlProtocol = (() => {
      try { return new URL(request.url).protocol.replace(":", "") } catch { return "" }
    })()
    console.log(urlProtocol)
    // Allow override via env
    // Decide cookie attributes based on transport security
    const isHttps = (forwardedProto === "https" || urlProtocol === "https")
    const secureCookie = isHttps
    const sameSiteValue = isHttps ? "none" : "lax"
    const cookieDomain = process.env.AUTH_COOKIE_DOMAIN || undefined

    response.cookies.set({
      name: "auth-token",
      value: "",
      httpOnly: true,
      secure: secureCookie,
      sameSite: sameSiteValue,
      maxAge: 24 * 60 * 60, // 24 hours
      path: "/",
      domain: cookieDomain
    })

    // Also add header for debugging
    response.headers.set("X-Auth-Token", "")

    return response
  } catch (error) {
    console.error("Error en logout:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

// Export nombrado para compatibilidad
export const logout = POST
