import { type NextRequest, NextResponse } from "next/server"

export async function POST() {
  try {
    // Crear respuesta
    const response = NextResponse.json({ message: "Logout exitoso" }, { status: 200 })

    // Limpiar cookies de autenticación
     response.cookies.delete("auth-token")

    response.cookies.set("auth-token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 0,
      path: "/",
    })

    response.cookies.set("refresh-token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 0,
      path: "/",
    })

    return response
  } catch (error) {
    console.error("Error en logout:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

// Export nombrado para compatibilidad
export const logout = POST
