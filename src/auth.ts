import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { z } from "zod"
import { authConfig } from "@/auth.config"
import { configManager } from "@/services/configManager"

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  device_name: z.string().optional(),
})


export const { handlers, auth, signIn, signOut } = NextAuth({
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

        const [maxAttempts, sessionTimeoutMinutes] = await Promise.all([
          configManager.getNumber('security_login_attempts'),
          configManager.getNumber('security_session_timeout'),
        ])
        const timeoutMinutes = sessionTimeoutMinutes ?? 30

        const apiUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1"
        try {
          const response = await fetch(`${apiUrl}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              email,
              password,
              device_name: device_name || "web",
            }),
          })

          if (!response.ok) {
            return null
          }

          const data = await response.json()
          if (!data || !data.token || !data.user) {
            return null
          }

          // Login returns: { token, user: { data: { id, type, attributes } } }
          const apiUser = data.user?.data ?? data.user
          const attrs = apiUser?.attributes ?? {}

          const userId = parseInt(String(apiUser?.id), 10)
          if (!userId || isNaN(userId)) {
            console.error("Laravel login: missing or invalid user id", { user: data.user })
            return null
          }

          const nameParts = (attrs.name || "").trim().split(/\s+/)
          const firstName = nameParts[0] || ""
          const lastName = nameParts.slice(1).join(" ") || ""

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
            permissions = rawPermissions.map((p: any) => {
              if (typeof p === 'string') return p
              if (typeof p === 'object' && p !== null) {
                return p.name || p.slug || p.permission || Object.keys(p)[0]
              }
              return String(p)
            }).filter(Boolean)
          } else if (typeof rawPermissions === 'object' && rawPermissions !== null) {
            permissions = Object.keys(rawPermissions)
          }

          return {
            id: String(userId),
            email: attrs.email || email,
            name: attrs.name || "",
            user_id: userId,
            first_name: firstName,
            last_name: lastName,
            status: "activo",
            role_id: role.id,
            color: attrs.color || "#000000",
            request_new_password: attrs.request_new_password ?? false,
            is_system: attrs.is_system ?? false,
            phone: attrs.phone || "",
            church_ids: [],
            permissions,
            session_timeout_minutes: timeoutMinutes,
            role,
            access_token: data.token,
          }
        } catch (error) {
          console.error("Laravel login error:", error)
          return null
        }
      },
    }),
  ],
})
