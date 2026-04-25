import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import bcrypt from "bcrypt"
import { z } from "zod"
import { eq } from "drizzle-orm"
import { db } from "@/drizzle/db"
import { users, userChurches } from "@/drizzle/schema"
import { authConfig } from "@/auth.config"

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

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

        const user = await db.query.users.findFirst({
          where: eq(users.email, email),
          with: {
            role: { with: { permissions: true } },
          },
        })

        if (!user?.role) return null

        const validPassword = await bcrypt.compare(password, user.password)
        if (!validPassword) return null

        if (user.status !== "activo") return null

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
          role: { id: user.role.id, name: user.role.name, color: user.role.color },
        }
      },
    }),
  ],
})
