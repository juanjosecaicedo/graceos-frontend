import { auth } from "@/auth"
import { NextResponse } from "next/server"

function mapLaravelUser(laravelUser: any) {
  if (!laravelUser) return null
  const attrs = laravelUser.attributes || {}
  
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
    id: Number(laravelUser.id),
    name: attrs.name || `${firstName} ${lastName}`.trim(),
    email: attrs.email,
    status: "activo",
    role_id: role.id,
    request_new_password: attrs.request_new_password ?? false,
    color: attrs.color || "#000000",
    is_system: attrs.is_system ?? false,
    church_id: null,
    phone: attrs.phone || "",
    avatar: attrs.avatar || null,
    role,
    permissions,
    additional_permissions: permissions,
  }
}

export async function GET() {
  const session = await auth()

  if (!session?.user) {
    return NextResponse.json({ error: "No autenticado", code: "NO_SESSION" }, { status: 401 })
  }

  const { user } = session
  const token = user.access_token

  if (token) {
    const apiUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1"
    try {
      const response = await fetch(`${apiUrl}/me`, {
        method: "GET",
        headers: {
          "Accept": "application/vnd.api+json, application/json",
          "Authorization": `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const resData = await response.json()
        const apiUser = resData.data || resData.user
        if (apiUser) {
          const mapped = mapLaravelUser(apiUser)
          if (mapped) {
            return NextResponse.json({ user: mapped })
          }
        }
      }
    } catch (error) {
      console.error("Error fetching me from Laravel API:", error)
    }
  }

  return NextResponse.json({
    user: {
      id: user.user_id,
      name: user.name || `${user.first_name || ""} ${user.last_name || ""}`.trim(),
      email: user.email,
      status: user.status,
      role_id: user.role_id,
      request_new_password: user.request_new_password,
      color: user.color,
      is_system: user.is_system,
      church_id: null,
      phone: user.phone,
      avatar: (user as any).avatar || null,
      role: user.role,
      permissions: user.permissions ?? [],
      additional_permissions: user.permissions ?? [],
    },
  })
}
