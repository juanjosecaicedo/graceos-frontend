import { getToken } from "next-auth/jwt"
import { type NextRequest, NextResponse } from "next/server"

function mapLaravelUser(resource: any) {
  if (!resource || typeof resource !== "object") return null

  const id = parseInt(String(resource.id), 10)
  if (!id || isNaN(id)) return null

  const attrs = resource.attributes ?? {}

  const firstRole = attrs.roles?.[0]
  const role = firstRole
    ? { id: Number(firstRole.id), name: firstRole.name ?? "", color: attrs.color ?? "#000000" }
    : { id: 0, name: "User", color: "#000000" }

  const rawPermissions = attrs.permissions
  let permissions: string[] = []
  if (Array.isArray(rawPermissions)) {
    permissions = rawPermissions
      .map((p: any) => (typeof p === "string" ? p : p?.name ?? ""))
      .filter(Boolean)
  }

  return {
    id,
    name: attrs.name ?? "",
    email: attrs.email ?? "",
    role_id: role.id,
    request_new_password: attrs.request_new_password ?? false,
    color: attrs.color ?? "#000000",
    is_system: attrs.is_system ?? false,
    is_active: attrs.is_active,
    phone: attrs.phone ?? "",
    avatar: attrs.avatar ?? null,
    role,
    permissions,
    additional_permissions: permissions,
  }
}

export async function GET(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET })

  if (!token) {
    return NextResponse.json({ user: null })
  }

  if (token.access_token) {
    const apiUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL ?? "http://localhost/api/v1"
    try {
      const response = await fetch(`${apiUrl}/me`, {
        method: "GET",
        headers: {
          Accept: "application/vnd.api+json, application/json",
          Authorization: `Bearer ${token.access_token}`,
        },
      })

      if (response.status === 401) {
        return NextResponse.json({ error: "Session expired", code: "TOKEN_EXPIRED" }, { status: 401 })
      }

      if (response.ok) {
        const body = await response.json()
        // /me returns { data: { id, type, attributes } }
        const resource = body.data ?? body.user?.data
        const mapped = mapLaravelUser(resource)
        if (mapped) {
          return NextResponse.json({ user: mapped })
        }
      }
    } catch {
      // Fall through to session data
    }
  }

  // Fallback: usar datos del token JWT (stored during login in jwt callback)
  const id = (token.user_id as number) ?? (token.sub ? parseInt(token.sub, 10) : null)

  return NextResponse.json({
    user: {
      id,
      name: (token.name as string) ?? "",
      email: (token.email as string) ?? "",
      is_active: (token.is_active as boolean) ?? false,
      role_id: (token.role_id as number) ?? 0,
      request_new_password: (token.request_new_password as boolean) ?? false,
      color: (token.color as string) ?? "#000000",
      is_system: (token.is_system as boolean) ?? false,
      phone: (token.phone as string) ?? "",
      avatar: null,
      role: (token.role as any) ?? { id: 0, name: "User", color: "#000000" },
      permissions: (token.permissions as string[]) ?? [],
      additional_permissions: (token.permissions as string[]) ?? [],
    },
  })
}
