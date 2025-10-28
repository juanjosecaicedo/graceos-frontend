import {NextRequest, NextResponse} from "next/server";
import {loginSchema} from "@/lib/zod-validations";
import {HTTP_STATUS} from "@/lib/http-status";
import {AuthService} from "@/services/authService"

export async function POST({request}: { request: NextRequest }) {
  try {
    const body = await request.json()

    const result = loginSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({
        error: "Datos invalidos",
        details: result.error.format()
      }, {status: HTTP_STATUS.BAD_REQUEST})
    }

    const authResult = await AuthService.login(result.data)
    if (!authResult) {
      return NextResponse.json({
        error: "Tus credenciales son invalidas",
      }, {status: HTTP_STATUS.UNAUTHORIZED})
    }

    const {user, token} = authResult
    if (user.status !== "activo") {
      const message = user.status === "pendiente"
        ? "Tu cuenta está pendiente de activación"
        : "Tu cuenta está inactiva"

      return NextResponse.json(
        {error: message, code: "FORBIDDEN"},
        {status: HTTP_STATUS.FORBIDDEN}
      )
    }

    return NextResponse.json({
      user,
      token
    }, {status: HTTP_STATUS.OK})

  } catch (e) {
    return NextResponse.json({
      error: "Error",
      details: e instanceof Error ? e.message : "Error desconocido"
    }, {status: HTTP_STATUS.INTERNAL_SERVER_ERROR})
  }
}