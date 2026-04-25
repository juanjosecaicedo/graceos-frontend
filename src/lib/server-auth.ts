import { auth } from "@/auth"
import type { Session } from "next-auth"

export async function getCurrentUser(): Promise<Session["user"] | null> {
  const session = await auth()
  return session?.user ?? null
}

export function hasServerPermission(
  userPermissions: string[],
  requiredPermissions: string[]
): boolean {
  if (userPermissions.includes("*")) return true
  if (requiredPermissions.length === 0) return true
  return requiredPermissions.some((p) => userPermissions.includes(p))
}
