import type { NextAuthOptions } from "next-auth"

export const authConfig: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24,
  },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`
      try {
        if (new URL(url).origin === baseUrl) return url
      } catch {
        // fallback
      }
      return baseUrl
    },
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.user_id = user.user_id
        token.name = user.name
        token.role_id = user.role_id
        token.color = user.color
        token.request_new_password = user.request_new_password
        token.is_system = user.is_system
        token.is_active = user.is_active
        token.has_2fa_enabled = user.has_2fa_enabled
        token.church_ids = user.church_ids
        token.permissions = user.permissions
        token.role = user.role
        token.phone = user.phone
        token.access_token = user.access_token
        if (user.session_timeout_minutes) {
          token.exp = Math.floor(Date.now() / 1000) + user.session_timeout_minutes * 60
        }
      }
      if (trigger === "update" && session) {
        if (session.request_new_password !== undefined) {
          token.request_new_password = session.request_new_password
        }
      }
      return token
    },
    session({ session, token }) {
      if (session?.user) {
        session.user.user_id = token.user_id as number
        session.user.name = token.name as string
        session.user.role_id = token.role_id as number
        session.user.color = token.color as string
        session.user.request_new_password = token.request_new_password as boolean
        session.user.is_system = token.is_system as boolean
        session.user.is_active = token.is_active as boolean
        session.user.has_2fa_enabled = Boolean(token.has_2fa_enabled)
        session.user.church_ids = (token.church_ids as number[]) ?? []
        session.user.permissions = (token.permissions as string[]) ?? []
        session.user.role = token.role as { id: number; name: string; color: string }
        session.user.phone = (token.phone as string | null) ?? null
        session.user.access_token = token.access_token as string | undefined
      }
      return session
    },
  },
}
