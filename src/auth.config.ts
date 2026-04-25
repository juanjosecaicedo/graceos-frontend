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
        token.userId = user.userId
        token.firstName = user.firstName
        token.lastName = user.lastName
        token.status = user.status
        token.roleId = user.roleId
        token.color = user.color
        token.requestNewPassword = user.requestNewPassword
        token.isGlobal = user.isGlobal
        token.churchIds = user.churchIds
        token.permissions = user.permissions
        token.role = user.role
        token.phone = user.phone
        if (user.sessionTimeoutMinutes) {
          token.exp = Math.floor(Date.now() / 1000) + user.sessionTimeoutMinutes * 60
        }
      }
      return token
    },
    session({ session, token }) {
      session.user.userId = token.userId as number
      session.user.firstName = (token.firstName as string | null) ?? null
      session.user.lastName = (token.lastName as string | null) ?? null
      session.user.status = token.status as string
      session.user.roleId = token.roleId as number
      session.user.color = token.color as string
      session.user.requestNewPassword = token.requestNewPassword as boolean
      session.user.isGlobal = token.isGlobal as boolean
      session.user.churchIds = (token.churchIds as number[]) ?? []
      session.user.permissions = (token.permissions as string[]) ?? []
      session.user.role = token.role as { id: number; name: string; color: string }
      session.user.phone = (token.phone as string | null) ?? null
      return session
    },
  },
} satisfies NextAuthConfig
