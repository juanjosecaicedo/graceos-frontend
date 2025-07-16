import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/services/authService"
import { z } from "zod"

const schema = z.object({
  currentPassword: z.string().min(1, "La contraseña actual es requerida"),
  newPassword: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres"),
  confirmPassword: z.string()
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"]
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = schema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json({ error: "Datos inválidos", details: validation.error.errors }, { status: 400 })
    }

    const token = request.cookies.get("auth-token")?.value
      || request.headers.get("authorization")?.replace("Bearer ", "")
      || request.headers.get("x-auth-token")

    if (!token) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const user = await AuthService.verifyToken(token)
    if (!user) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const ok = await AuthService.changePassword({
      userId: user.id,
      currentPassword: validation.data.currentPassword,
      newPassword: validation.data.newPassword
    })

    if (!ok) {
      return NextResponse.json({ error: "La contraseña actual es incorrecta" }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: "Contraseña cambiada correctamente" })
  } catch (error) {
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}