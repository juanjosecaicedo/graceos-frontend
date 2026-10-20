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

export const authOptions: NextAuthOptions = {
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
        device_name: { label: "Dispositivo", type: "text" },
      },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials)
        if (!parsed.success) return null

        const { email, password, device_name } = parsed.data

        const timeoutMinutes = 224

        const apiUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1"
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

          if (!response.ok) {
            let errorMessage = "Credenciales incorrectas"
            try {
              const errorData = await response.json()
              if (errorData) {
                const firstValidationError = errorData.errors
                  ? (typeof errorData.errors === "string"
                      ? errorData.errors
                      : Object.values(errorData.errors).flat()[0])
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
            throw new Error(errorMessage)
          }

          const data = await response.json()
          if (!data || !data.token || !data.user) {
            throw new Error("Respuesta inválida del servidor de autenticación")
          }

          const expiresInMinutes: number = data.expires_in_minutes ?? timeoutMinutes

          // Login returns: { token, user: { data: { id, type, attributes } } }
          const apiUser = data.user?.data ?? data.user
          const attrs = apiUser?.attributes ?? {}

          const userId = parseInt(String(apiUser?.id), 10)
          if (!userId || isNaN(userId)) {
            console.error("Laravel login: missing or invalid user id", { user: data.user })
            throw new Error("Identificador de usuario inválido en la respuesta")
          }

          const firstRole = attrs.roles?.[0]
          const role = firstRole ? {
            id: Number(firstRole.id),
            name: firstRole.name || "",
            color: attrs.color || "#000000"
          } : {
            id: 0,
            name: "User",
            color: "#000000"
          }

          let permissions: string[] = []
          const rawPermissions = attrs.permissions
          if (Array.isArray(rawPermissions)) {
            permissions = rawPermissions.map((p: unknown) => {
              if (typeof p === 'string') return p
              if (typeof p === 'object' && p !== null) {
                const obj = p as Record<string, string>
                return obj.name || obj.slug || obj.permission || Object.keys(obj)[0]
              }
              return String(p)
            }).filter(Boolean)
          } else if (typeof rawPermissions === 'object' && rawPermissions !== null) {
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
            email: attrs.email || email,
            name: attrs.name || "",
            user_id: userId,
            role_id: role.id,
            color: attrs.color || "#000000",
            request_new_password: isPasswordExpired,
            is_system: attrs.is_system ?? false,
            is_active: attrs.is_active,
            phone: attrs.phone || "",
            church_ids: [],
            permissions,
            session_timeout_minutes: expiresInMinutes,
            role,
            access_token: data.token,
          }
        } catch (error) {
          console.error("Laravel login error:", error)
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
