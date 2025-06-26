import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db/connection"
import { roles } from "@/lib/db/schema"
import { eq, like } from "drizzle-orm"
import { z } from "zod"

const createRoleSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  permissions: z.array(z.string()),
  color: z
    .string()
    .regex(/^#[0-9A-F]{6}$/i)
    .default("#3B82F6"),
})

const updateRoleSchema = createRoleSchema.partial()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const includeSystem = searchParams.get("includeSystem") === "true"

    let query = db.select().from(roles)

    const conditions = []

    if (search) {
      conditions.push(like(roles.name, `%${search}%`))
    }

    if (!includeSystem) {
      conditions.push(eq(roles.isSystem, false))
    }

    if (conditions.length > 0) {
      query = query.where(
        conditions.length === 1 ? conditions[0] : conditions.reduce((acc, condition) => acc && condition),
      )
    }

    const result = await query.orderBy(roles.name)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error fetching roles:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createRoleSchema.parse(body)

    // Check if role already exists
    const [existingRole] = await db.select().from(roles).where(eq(roles.name, validatedData.name)).limit(1)

    if (existingRole) {
      return NextResponse.json({ error: "El rol ya existe" }, { status: 400 })
    }

    // Create role
    const [newRole] = await db
      .insert(roles)
      .values({
        ...validatedData,
        isSystem: false,
      })
      .returning()

    return NextResponse.json(newRole, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Datos inválidos", details: error.errors }, { status: 400 })
    }

    console.error("Error creating role:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
