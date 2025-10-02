import {db} from "@/drizzle/db"
import {users, userChurches} from "@/drizzle/schema"
import {eq} from "drizzle-orm"
import bcrypt from "bcrypt"
import * as jwt from "jsonwebtoken"

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUser {
  id: number
  email: string
  firstName: string | null
  lastName: string | null
  status: string
  roleId: number
  color: string
  requestNewPassword: boolean
  churchId: number | null
  churchIds?: number[]
  isGlobal: boolean
  phone: string | null
  role: {
    id: number
    name: string
    color: string
    permissions: string[]
  }
}

export interface TokenPayload {
  userId: string
  email: string
  roleId: string
  permissions: string[]
  status: string
  requestNewPassword: boolean
  exp: number
  iat: number
}

export class AuthService {
  private static JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key-for-development"
  private static JWT_EXPIRES_IN = 60 * 60 * 24

  /**
   * Authenticate user with email and password
   */
  static async login(credentials: LoginCredentials): Promise<{ user: AuthUser; token: string } | null> {
    try {
      // Find user by email with role and permissions
      const user = await db.query.users.findFirst({
        where: eq(users.email, credentials.email),
        with: {
          role: {
            with: {
              permissions: true
            }
          }
        }
      })


      if (!user || !user.role) {
        return null
      }

      // Verify password
      const match = await bcrypt.compare(credentials.password, user.password)

      if (!match) {
        return null
      }

      // Get allowed permissions for the role
      const permissions = user.role.permissions
        .filter(rp => rp.allowed)
        .map(rp => rp.permission)

      // Load church links for multi-church support
      const links = await db.query.userChurches.findMany({
        where: eq(userChurches.userId, user.id)
      })
      const churchIds = links.map(l => l.churchId).filter((v): v is number => typeof v === 'number')

      // Create auth user object
      const authUser: AuthUser = {
        id: user.id,
        churchId: user.churchId,
        churchIds,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        roleId: user.roleId,
        color: user.color,
        requestNewPassword: user.requestNewPassword || false,
        isGlobal: user.isGlobal || false,
        phone: user.phone,
        role: {
          id: user.role.id,
          name: user.role.name,
          color: user.role.color,
          permissions
        }
      }

      // Generate JWT token
      const tokenPayload: Omit<TokenPayload, 'exp' | 'iat'> = {
        userId: user.id.toString(),
        email: user.email,
        roleId: user.roleId.toString(),
        permissions,
        status: user.status,
        requestNewPassword: user.requestNewPassword || false
      }

      const token = jwt.sign(tokenPayload, this.JWT_SECRET, {
        expiresIn: this.JWT_EXPIRES_IN
      })

      return {user: authUser, token}
    } catch (error) {
      return null
    }
  }

  /**
   * Verify JWT token and return user data
   */
  static async verifyToken(token: string): Promise<AuthUser | null> {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as TokenPayload

      // Get fresh user data from database
      const user = await db.query.users.findFirst({
        where: eq(users.id, parseInt(decoded.userId)),
        with: {
          role: {
            with: {
              permissions: true
            }
          }
        }
      })

      if (!user || !user.role) {
        return null
      }

      // Get allowed permissions for the role
      const permissions = user.role.permissions
        .filter(rp => rp.allowed)
        .map(rp => rp.permission)

      // Load church links for multi-church support
      const links = await db.query.userChurches.findMany({
        where: eq(userChurches.userId, user.id)
      })
      const churchIds = links.map(l => l.churchId).filter((v): v is number => typeof v === 'number')

      return {
        id: user.id,
        churchId: user.churchId,
        churchIds,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        roleId: user.roleId,
        color: user.color,
        requestNewPassword: user.requestNewPassword || false,
        isGlobal: user.isGlobal || false,
        phone: user.phone,
        role: {
          id: user.role.id,
          name: user.role.name,
          color: user.role.color,
          permissions
        }
      }
    } catch (error) {
      console.error("Error verifying token:", error)
      return null
    }
  }

  /**
   * Get user by ID with role and permissions
   */
  static async getUserById(userId: number): Promise<AuthUser | null> {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        with: {
          role: {
            with: {
              permissions: true
            }
          }
        }
      })

      if (!user || !user.role) {
        return null
      }

      // Get allowed permissions for the role
      const permissions = user.role.permissions
        .filter(rp => rp.allowed)
        .map(rp => rp.permission)

      // Load church links for multi-church support
      const links = await db.query.userChurches.findMany({
        where: eq(userChurches.userId, user.id)
      })
      const churchIds = links.map(l => l.churchId).filter((v): v is number => typeof v === 'number')

      return {
        id: user.id,
        churchId: user.churchId || null,
        churchIds,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        roleId: user.roleId,
        requestNewPassword: user.requestNewPassword || false,
        isGlobal: user.isGlobal || false,
        color: user.color,
        phone: user.phone,
        role: {
          id: user.role.id,
          name: user.role.name,
          color: user.role.color,
          permissions
        }
      }
    } catch (error) {
      console.error("Error getting user by ID:", error)
      return null
    }
  }

  /**
   * Update user password and clear requestNewPassword flag
   */
  static async updatePassword(userId: number, newPassword: string): Promise<boolean> {
    try {
      const hashedPassword = await bcrypt.hash(newPassword, 12)

      await db.update(users)
        .set({
          password: hashedPassword,
          requestNewPassword: false,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId))

      return true
    } catch (error) {
      console.error("Error updating password:", error)
      return false
    }
  }

  /**
   * Check if user has specific permission
   */
  static async userHasPermission(userId: number, permission: string): Promise<boolean> {
    try {
      const user = await this.getUserById(userId)
      if (!user || user.status !== "activo") {
        return false
      }

      return user.role.permissions.includes(permission)
    } catch (error) {
      console.error("Error checking user permission:", error)
      return false
    }
  }

  /**
   * Get user permissions
   */
  static async getUserPermissions(userId: number): Promise<string[]> {
    try {
      const user = await this.getUserById(userId)
      if (!user || user.status !== "activo") {
        return []
      }

      return user.role.permissions
    } catch (error) {
      console.error("Error getting user permissions:", error)
      return []
    }
  }

  static async changePassword({userId, currentPassword, newPassword}: {
    userId: number
    currentPassword: string
    newPassword: string
  }) {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    })
    if (!user) {
      return false
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password)
    if (!isValidPassword) {
      return false
    }
    const hashedPassword = await bcrypt.hash(newPassword, 12)

    await db.update(users).set({
      password: hashedPassword,
      updatedAt: new Date()
    }).where(eq(users.id, userId))

    return true
  }
}