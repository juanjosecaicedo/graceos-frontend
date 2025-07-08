import {cookies, headers} from "next/headers"
import {jwtVerify, SignJWT} from "jose"

interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  roleId: string
  status: "active" | "inactive" | "pending"
  additionalPermissions: string[]
}

interface TokenPayload {
  userId: string
  email: string
  roleId: string
  permissions: string[]
  status: "active" | "inactive" | "pending"
  exp: number
  iat: number
}

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key")

// Función para crear un token JWT
export async function createToken(user: User): Promise<string> {
  const payload = {
    userId: user.id,
    email: user.email,
    roleId: user.roleId,
    permissions: user.additionalPermissions,
    status: user.status,
  }

  return await new SignJWT(payload)
    .setProtectedHeader({alg: "HS256"})
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET)
}

// Función para verificar un token JWT
export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const {payload} = await jwtVerify(token, JWT_SECRET)
    return payload as unknown as TokenPayload
  } catch (error) {
    console.error("Token verification failed:", error)
    return null
  }
}

// Función para obtener el usuario actual desde el servidor
export async function getCurrentUser(): Promise<TokenPayload | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return null
    }

    return await verifyToken(token)
  } catch (error) {
    console.error("Error getting current user:", error)
    return null
  }
}

// Función para obtener información del usuario desde los headers (agregados por middleware)
export async function getUserFromHeaders(): Promise<{
  userId: string
  email: string
  roleId: string
  permissions: string[]
} | null> {
  try {
    const headersList = await headers()
    const userId = headersList.get("x-user-id")
    const email = headersList.get("x-user-email")
    const roleId = headersList.get("x-user-role")
    const permissionsHeader = headersList.get("x-user-permissions")

    if (!userId || !email || !roleId || !permissionsHeader) {
      return null
    }

    const permissions = JSON.parse(permissionsHeader)

    return {
      userId,
      email,
      roleId,
      permissions,
    }
  } catch (error) {
    console.error("Error getting user from headers:", error)
    return null
  }
}

// Función para verificar permisos en el servidor
export function hasServerPermission(userPermissions: string[], requiredPermissions: string[]): boolean {
  if (userPermissions.includes("*")) return true
  if (requiredPermissions.length === 0) return true
  return requiredPermissions.some((permission) => userPermissions.includes(permission))
}

// Función para establecer el token en las cookies
export async function setAuthCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set("auth-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24, // 24 horas
    path: "/",
  })
}

// Función para eliminar el token de las cookies
export async function clearAuthCookie() {
  const cookieStore = await cookies()
  cookieStore.delete("auth-token")
}

// Función para refrescar el token
export async function refreshToken(currentToken: string): Promise<string | null> {
  try {
    const payload = await verifyToken(currentToken)
    if (!payload) return null

    // Verificar si el token expira en menos de 1 hora
    const now = Math.floor(Date.now() / 1000)
    const timeUntilExpiry = payload.exp - now

    if (timeUntilExpiry < 3600) {
      // Menos de 1 hora
      // Crear nuevo token con la misma información
      const user: User = {
        id: payload.userId,
        firstName: "", // Estos campos se obtendrían de la base de datos
        lastName: "",
        email: payload.email,
        roleId: payload.roleId,
        status: payload.status,
        additionalPermissions: payload.permissions,
      }

      return await createToken(user)
    }

    return currentToken
  } catch (error) {
    console.error("Error refreshing token:", error)
    return null
  }
}
