import type { NextAuthConfig } from "next-auth"

export const authConfig = {
  trustHost: true,
  session: {
    strategy: "jwt" as const,
    maxAge: 60 * 60 * 24,
  },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.user_id = user.user_id
        token.first_name = user.first_name
        token.last_name = user.last_name
        token.status = user.status
        token.role_id = user.role_id
        token.color = user.color
        token.request_new_password = user.request_new_password
        token.is_global = user.is_global
        token.church_ids = user.church_ids
        token.permissions = user.permissions
        token.role = user.role
        token.phone = user.phone
        token.access_token = user.access_token
        if (user.session_timeout_minutes) {
          token.exp = Math.floor(Date.now() / 1000) + user.session_timeout_minutes * 60
        }
      }
      return token
    },
    session({ session, token }) {
      session.user.user_id = token.user_id as number
      session.user.first_name = (token.first_name as string | null) ?? null
      session.user.last_name = (token.last_name as string | null) ?? null
      session.user.status = token.status as string
      session.user.role_id = token.role_id as number
      session.user.color = token.color as string
      session.user.request_new_password = token.request_new_password as boolean
      session.user.is_global = token.is_global as boolean
      session.user.church_ids = (token.church_ids as number[]) ?? []
      session.user.permissions = (token.permissions as string[]) ?? []
      session.user.role = token.role as { id: number; name: string; color: string }
      session.user.phone = (token.phone as string | null) ?? null
      session.user.access_token = token.access_token as string | undefined
      return session
    },
  },
} satisfies NextAuthConfig
