import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db/connection"
import { churches } from "@/drizzle/schema/churches"
import { churchFormSchema } from "@/lib/validations"
import { eq, ilike, or, and } from "drizzle-orm"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const type = searchParams.get("type")
    const status = searchParams.get("status")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    let query = db.select().from(churches)

    // Aplicar filtros
    const conditions = []

    if (search) {
      conditions.push(
        or(
          ilike(churches.name, `%${search}%`),
          ilike(churches.city, `%${search}%`),
          ilike(churches.state, `%${search}%`),
        ),
      )
    }

    if (type && type !== "all") {
      conditions.push(eq(churches.type, type))
    }

    if (status && status !== "all") {
      conditions.push(eq(churches.status, status))
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions))
    }

    const result = await query.limit(limit).offset(offset).orderBy(churches.createdAt)

    // Contar total para paginación
    const totalQuery = db.select({ count: churches.id }).from(churches)
    if (conditions.length > 0) {
      totalQuery.where(and(...conditions))
    }
    const [{ count: total }] = await totalQuery

    return NextResponse.json({
      churches: result,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching churches:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = churchFormSchema.parse(body)

    const [newChurch] = await db
      .insert(churches)
      .values({
        ...validatedData,
        foundationDate: validatedData.foundationDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()

    return NextResponse.json(newChurch, { status: 201 })
  } catch (error) {
    console.error("Error creating church:", error)
    return NextResponse.json({ error: "Error al crear la iglesia" }, { status: 400 })
  }
}
