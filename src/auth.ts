import NextAuth, { getServerSession, type NextAuthOptions } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import type { GetServerSidePropsContext, NextApiRequest, NextApiResponse } from "next"
import { z } from "zod"
import { authConfig } from "@/auth.config"
import { getForwardHeaders } from "@/lib/api"

export { signIn, signOut } from "next-auth/react"

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  device_name: z.string().optional(),
})

const twoFactorChallengeSchema = z.object({
  challenge_token: z.string().min(1),
  code: z.string().optional(),
  recovery_code: z.string().optional(),
  device_name: z.string().optional(),
})

function resolveLaravelApiUrl(): string {
  return (
    process.env.LARAVEL_INTERNAL_API_URL ||
    process.env.LARAVEL_API_URL ||
    process.env.NEXT_PUBLIC_LARAVEL_API_URL ||
    "http://localhost/api/v1"
  )
}

async function parseErrorFromResponse(
  response: Response,
  fallbackMessage: string
): Promise<string> {
  let errorMessage = fallbackMessage
  try {
    const errorData = await response.json()
    if (errorData) {
      const firstValidationError = errorData.errors
        ? typeof errorData.errors === "string"
          ? errorData.errors
          : Object.values(errorData.errors).flat()[0]
        : null

      if (firstValidationError && typeof firstValidationError === "string") {
        errorMessage = firstValidationError
      } else if (errorData.message && typeof errorData.message === "string") {
        errorMessage = errorData.message
      } else if (errorData.error && typeof errorData.error === "string") {
        errorMessage = errorData.error
      }
    }
  } catch {
    try {
      const text = await response.text()
      if (text && text.length < 300) errorMessage = text
    } catch {
      errorMessage = response.statusText || `HTTP ${response.status}`
    }
  }
  return errorMessage
}

function mapAuthenticatedUserResponse(
  data: Record<string, unknown>,
  fallbackEmail = ""
) {
  const timeoutMinutes = 224

  if (!data || !data.token || !data.user) {
    throw new Error("Respuesta inválida del servidor de autenticación")
  }

  const expiresInMinutes: number =
    typeof data.expires_in_minutes === "number"
      ? data.expires_in_minutes
      : timeoutMinutes

  const userWrapper = data.user as Record<string, unknown>
  const apiUser = (userWrapper?.data ?? userWrapper) as Record<string, unknown>
  const attrs = (apiUser?.attributes ?? {}) as Record<string, unknown>

  const userId = parseInt(String(apiUser?.id), 10)
  if (!userId || isNaN(userId)) {
    console.error("Laravel login: missing or invalid user id", { user: data.user })
    throw new Error("Identificador de usuario inválido en la respuesta")
  }

  const roles = Array.isArray(attrs.roles) ? attrs.roles : []
  const firstRole = roles[0] as Record<string, unknown> | undefined
  const color = typeof attrs.color === "string" ? attrs.color : "#000000"
  const role = firstRole
    ? {
        id: Number(firstRole.id),
        name: typeof firstRole.name === "string" ? firstRole.name : "",
        color,
      }
    : {
        id: 0,
        name: "User",
        color: "#000000",
      }

  let permissions: string[] = []
  const rawPermissions = attrs.permissions
  if (Array.isArray(rawPermissions)) {
    permissions = rawPermissions
      .map((p: unknown) => {
        if (typeof p === "string") return p
        if (typeof p === "object" && p !== null) {
          const obj = p as Record<string, string>
          return obj.name || obj.slug || obj.permission || Object.keys(obj)[0]
        }
        return String(p)
      })
      .filter(Boolean)
  } else if (typeof rawPermissions === "object" && rawPermissions !== null) {
    permissions = Object.keys(rawPermissions)
  }

  const isPasswordExpired = Boolean(
    data.password_expired ||
      data.request_new_password ||
      attrs.password_expired ||
      attrs.request_new_password
  )

  return {
    id: String(userId),
    email: typeof attrs.email === "string" ? attrs.email : fallbackEmail,
    name: typeof attrs.name === "string" ? attrs.name : "",
    user_id: userId,
    role_id: role.id,
    color,
    request_new_password: isPasswordExpired,
    is_system: Boolean(attrs.is_system),
    is_active: Boolean(attrs.is_active),
    has_2fa_enabled: Boolean(attrs.has_2fa_enabled),
    phone: typeof attrs.phone === "string" ? attrs.phone : "",
    church_ids: [],
    permissions,
    session_timeout_minutes: expiresInMinutes,
    role,
    access_token: String(data.token),
  }
}

export const authOptions: NextAuthOptions = {
  ...authConfig,
  providers: [
    Credentials({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
        device_name: { label: "Dispositivo", type: "text" },
      },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials)
        if (!parsed.success) return null

        const { email, password, device_name } = parsed.data
        const apiUrl = resolveLaravelApiUrl()

        try {
          const forwardHeaders = await getForwardHeaders()
          const response = await fetch(`${apiUrl}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              ...forwardHeaders,
            },
            body: JSON.stringify({
              email,
              password,
              device_name: device_name || "web",
            }),
          })

          if (response.status === 428) {
            const challengeBody = await response.json()
            const challengeToken = challengeBody?.["2fa_challenge_token"]
            if (typeof challengeToken === "string" && challengeToken.length > 0) {
              throw new Error(`2FA_REQUIRED:${challengeToken}`)
            }
          }

          if (!response.ok) {
            const errorMessage = await parseErrorFromResponse(
              response,
              "Credenciales incorrectas"
            )
            throw new Error(errorMessage)
          }

          const data = (await response.json()) as Record<string, unknown>
          return mapAuthenticatedUserResponse(data, email)
        } catch (error) {
          if (error instanceof Error && error.message.startsWith("2FA_REQUIRED:")) {
            throw error
          }
          console.error("Laravel login error:", error)
          if (error instanceof Error) {
            throw error
          }
          throw new Error("Error de conexión con el servidor")
        }
      },
    }),
    Credentials({
      id: "two-factor",
      name: "TwoFactor",
      credentials: {
        challenge_token: { label: "Challenge Token", type: "text" },
        code: { label: "Code", type: "text" },
        recovery_code: { label: "Recovery Code", type: "text" },
        device_name: { label: "Device", type: "text" },
      },
      authorize: async (credentials) => {
        const parsed = twoFactorChallengeSchema.safeParse(credentials)
        if (!parsed.success) return null

        const { challenge_token, code, recovery_code, device_name } = parsed.data
        const apiUrl = resolveLaravelApiUrl()

        try {
          const forwardHeaders = await getForwardHeaders()
          const payload: Record<string, string> = {
            device_name: device_name || "web",
          }
          if (code && code.trim().length > 0) {
            payload.code = code.trim()
          } else if (recovery_code && recovery_code.trim().length > 0) {
            payload.recovery_code = recovery_code.trim()
          }

          const response = await fetch(`${apiUrl}/auth/2fa/verify`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${challenge_token}`,
              ...forwardHeaders,
            },
            body: JSON.stringify(payload),
          })

          if (response.status === 401 || response.status === 403) {
            const errorMessage = await parseErrorFromResponse(
              response,
              "La sesión de verificación expiró. Inicia sesión nuevamente."
            )
            throw new Error(`2FA_CHALLENGE_EXPIRED:${errorMessage}`)
          }

          if (!response.ok) {
            const errorMessage = await parseErrorFromResponse(
              response,
              "Código de verificación inválido"
            )
            throw new Error(errorMessage)
          }

          const data = (await response.json()) as Record<string, unknown>
          return mapAuthenticatedUserResponse(data)
        } catch (error) {
          console.error("Laravel 2FA verify error:", error)
          if (error instanceof Error) {
            throw error
          }
          throw new Error("Error de conexión con el servidor")
        }
      },
    }),
  ],
}

const handler = NextAuth(authOptions)
export const handlers = { GET: handler, POST: handler }

export function auth(
  ...args:
    | [GetServerSidePropsContext["req"], GetServerSidePropsContext["res"]]
    | [NextApiRequest, NextApiResponse]
    | []
) {
  return getServerSession(...args, authOptions)
}

export default handler
