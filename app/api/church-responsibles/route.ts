import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db/connection"
import { churchResponsibles } from "@/lib/db/schemas/churches"
import { churchResponsibleFormSchema } from "@/lib/validations"
import { eq, ilike, or, and } from "drizzle-orm"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const position = searchParams.get("position")
    const status = searchParams.get("status")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    let query = db.select().from(churchResponsibles)

    // Aplicar filtros
    const conditions = []

    if (search) {
      conditions.push(
        or(
          ilike(churchResponsibles.firstName, `%${search}%`),
          ilike(churchResponsibles.lastName, `%${search}%`),
          ilike(churchResponsibles.email, `%${search}%`),
        ),
      )
    }

    if (position && position !== "all") {
      conditions.push(eq(churchResponsibles.position, position))
    }

    if (status && status !== "all") {
      conditions.push(eq(churchResponsibles.status, status))
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions))
    }

    const result = await query.limit(limit).offset(offset).orderBy(churchResponsibles.createdAt)

    // Contar total para paginación
    const totalQuery = db.select({ count: churchResponsibles.id }).from(churchResponsibles)
    if (conditions.length > 0) {
      totalQuery.where(and(...conditions))
    }
    const [{ count: total }] = await totalQuery

    return NextResponse.json({
      responsibles: result,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching church responsibles:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = churchResponsibleFormSchema.parse(body)

    const [newResponsible] = await db
      .insert(churchResponsibles)
      .values({
        ...validatedData,
        birthDate: validatedData.birthDate,
        ordainedDate: validatedData.ordainedDate || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()

    return NextResponse.json(newResponsible, { status: 201 })
  } catch (error) {
    console.error("Error creating church responsible:", error)
    return NextResponse.json({ error: "Error al crear el responsable" }, { status: 400 })
  }
}
