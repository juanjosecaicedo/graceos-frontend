import { auth } from "@/auth"
import { connection, type NextRequest, NextResponse } from "next/server"
import { getForwardHeaders } from "@/lib/api"

type LaravelUserResource = {
  id?: string | number
  password_expired?: boolean
  request_new_password?: boolean
  attributes?: {
    name?: string
    email?: string
    color?: string
    is_system?: boolean
    is_active?: boolean
    has_2fa_enabled?: boolean
    phone?: string
    avatar?: string | null
    request_new_password?: boolean
    password_expired?: boolean
    roles?: Array<{ id?: string | number; name?: string }>
    permissions?: Array<string | { name?: string }>
  }
}

function mapLaravelUser(
  resource: LaravelUserResource | null | undefined,
  rootData?: Record<string, unknown>,
  sessionUser?: { request_new_password?: boolean }
) {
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
      .map((p) => (typeof p === "string" ? p : p?.name ?? ""))
      .filter(Boolean)
  }

  const isPasswordExpired = Boolean(
    attrs.request_new_password ||
    attrs.password_expired ||
    resource.request_new_password ||
    resource.password_expired ||
    rootData?.password_expired ||
    rootData?.request_new_password ||
    sessionUser?.request_new_password
  )

  return {
    id,
    name: attrs.name ?? "",
    email: attrs.email ?? "",
    role_id: role.id,
    request_new_password: isPasswordExpired,
    color: attrs.color ?? "#000000",
    is_system: attrs.is_system ?? false,
    is_active: attrs.is_active,
    has_2fa_enabled: Boolean(attrs.has_2fa_enabled),
    phone: attrs.phone ?? "",
    avatar: attrs.avatar ?? null,
    role,
    permissions,
    additional_permissions: permissions,
  }
}

export async function GET(_request: NextRequest) {
  await connection()
  const session = await auth()

  if (!session || !session.user) {
    return NextResponse.json({ user: null })
  }

  const user = session.user

  if (user.access_token) {
    const apiUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL ?? "http://localhost/api/v1"
    try {
      const forwardHeaders = await getForwardHeaders()
      const response = await fetch(`${apiUrl}/me`, {
        method: "GET",
        headers: {
          Accept: "application/vnd.api+json, application/json",
          Authorization: `Bearer ${user.access_token}`,
          ...forwardHeaders,
        },
      })

      if (response.status === 401) {
        return NextResponse.json({ error: "Session expired", code: "TOKEN_EXPIRED" }, { status: 401 })
      }

      if (response.ok) {
        const body = await response.json()
        // /me returns { data: { id, type, attributes } }
        const resource = body.data ?? body.user?.data
        const mapped = mapLaravelUser(resource, body, user)
        if (mapped) {
          return NextResponse.json({ user: mapped })
        }
      }
    } catch (e) {
      console.error("Error fetching user from Laravel API /me:", e)
      // Fall through to session data
    }
  }

  // Fallback: usar datos de la sesión
  const id = user.user_id ?? (user.id ? parseInt(user.id, 10) : null)

  return NextResponse.json({
    user: {
      id,
      name: user.name ?? "",
      email: user.email ?? "",
      is_active: user.is_active ?? false,
      has_2fa_enabled: user.has_2fa_enabled ?? false,
      role_id: user.role_id ?? 0,
      request_new_password: user.request_new_password ?? false,
      color: user.color ?? "#000000",
      is_system: user.is_system ?? false,
      phone: user.phone ?? "",
      avatar: null,
      role: user.role ?? { id: 0, name: "User", color: "#000000" },
      permissions: user.permissions ?? [],
      additional_permissions: user.permissions ?? [],
    },
  })
}
