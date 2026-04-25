import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import bcrypt from "bcrypt"
import { z } from "zod"
import { eq } from "drizzle-orm"
import { db } from "@/drizzle/db"
import { users, userChurches } from "@/drizzle/schema"
import { authConfig } from "@/auth.config"
import { configManager } from "@/services/configManager"

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

// Track failed login attempts per email: { count, lockedUntil }
const failedAttempts = new Map<string, { count: number; lockedUntil: number }>()
const LOCK_DURATION_MS = 15 * 60 * 1000 // 15 minutes

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials)
        if (!parsed.success) return null

        const { email, password } = parsed.data

        const [maxAttempts, sessionTimeoutMinutes] = await Promise.all([
          configManager.getNumber('security_login_attempts'),
          configManager.getNumber('security_session_timeout'),
        ])
        const allowedAttempts = maxAttempts ?? 5
        const timeoutMinutes = sessionTimeoutMinutes ?? 30

        const attempt = failedAttempts.get(email)
        if (attempt && Date.now() < attempt.lockedUntil) return null
        if (attempt && Date.now() >= attempt.lockedUntil) failedAttempts.delete(email)

        const user = await db.query.users.findFirst({
          where: eq(users.email, email),
          with: {
            role: { with: { permissions: true } },
          },
        })

        if (!user?.role) {
          const current = failedAttempts.get(email) ?? { count: 0, lockedUntil: 0 }
          const count = current.count + 1
          failedAttempts.set(email, {
            count,
            lockedUntil: count >= allowedAttempts ? Date.now() + LOCK_DURATION_MS : 0,
          })
          return null
        }

        const validPassword = await bcrypt.compare(password, user.password)
        if (!validPassword) {
          const current = failedAttempts.get(email) ?? { count: 0, lockedUntil: 0 }
          const count = current.count + 1
          failedAttempts.set(email, {
            count,
            lockedUntil: count >= allowedAttempts ? Date.now() + LOCK_DURATION_MS : 0,
          })
          return null
        }

        if (user.status !== "activo") return null

        failedAttempts.delete(email)

        const permissions = user.role.permissions
          .filter((rp) => rp.allowed)
          .map((rp) => rp.permission)

        const links = await db.query.userChurches.findMany({
          where: eq(userChurches.userId, user.id),
        })
        const churchIds = links
          .map((l) => l.churchId)
          .filter((v): v is number => v !== null)

        return {
          id: user.id.toString(),
          email: user.email,
          name: [user.firstName, user.lastName].filter(Boolean).join(" "),
          userId: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          status: user.status,
          roleId: user.roleId,
          color: user.color,
          requestNewPassword: user.requestNewPassword ?? false,
          isGlobal: user.isGlobal ?? false,
          phone: user.phone,
          churchIds,
          permissions,
          sessionTimeoutMinutes: timeoutMinutes,
          role: { id: user.role.id, name: user.role.name, color: user.role.color },
        }
      },
    }),
  ],
})
