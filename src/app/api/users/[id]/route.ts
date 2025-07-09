import { type NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { z } from "zod"
import {db} from "@/drizzle/db";
import {roles, users} from "@/drizzle/schema";
import {UserService as service} from "@/services/userService";

const updateUserSchema = z.object({
  email: z.string().email().optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional(),
  roleId: z.number().optional(),
  status: z.enum(["active", "inactive", "pending"]).optional(),
  password: z.string().min(6).optional(),
})

/*export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = Number.parseInt(params.id)

    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        status: users.status,
        roleId: users.roleId,
        roleName: roles.name,
        roleColor: roles.color,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .leftJoin(roles, eq(users.roleId, roles.id))
      .where(eq(users.id, userId))
      .limit(1)

    if (!user) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error("Error fetching user:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = Number.parseInt(params.id)
    const body = await request.json()
    const validatedData = updateUserSchema.parse(body)

    // Check if user exists
    const [existingUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1)

    if (!existingUser) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 })
    }

    // If email is being updated, check for duplicates
    if (validatedData.email && validatedData.email !== existingUser.email) {
      const [emailExists] = await db.select().from(users).where(eq(users.email, validatedData.email)).limit(1)

      if (emailExists) {
        return NextResponse.json({ error: "El email ya está en uso" }, { status: 400 })
      }
    }

    // Hash password if provided
    const updateData: any = { ...validatedData }
    if (validatedData.password) {
      updateData.password = await bcrypt.hash(validatedData.password, 10)
    }

    // Update user
    const [updatedUser] = await db.update(users).set(updateData).where(eq(users.id, userId)).returning()

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser

    return NextResponse.json(userWithoutPassword)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Datos inválidos", details: error.errors }, { status: 400 })
    }

    console.error("Error updating user:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = Number.parseInt(params.id)

    // Check if user exists
    const [existingUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1)

    if (!existingUser) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 })
    }

    // Delete user
    await db.delete(users).where(eq(users.id, userId))

    return NextResponse.json({ message: "Usuario eliminado exitosamente" })
  } catch (error) {
    console.error("Error deleting user:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
*/

export async function GET(request: NextRequest, { params }: { params: { id: string }}) {
  const userId = Number.parseInt(params.id)
  const user = await service.show(userId)
  return NextResponse.json({})
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const userId = Number.parseInt(params.id)
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const userId = Number.parseInt(params.id)
}