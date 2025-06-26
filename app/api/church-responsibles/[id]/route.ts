import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db/connection"
import { churchResponsibles } from "@/lib/db/schemas/churches"
import { churchResponsibleFormSchema } from "@/lib/validations"
import { eq } from "drizzle-orm"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    const [responsible] = await db.select().from(churchResponsibles).where(eq(churchResponsibles.id, id))

    if (!responsible) {
      return NextResponse.json({ error: "Responsable no encontrado" }, { status: 404 })
    }

    return NextResponse.json(responsible)
  } catch (error) {
    console.error("Error fetching church responsible:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()
    const validatedData = churchResponsibleFormSchema.parse(body)

    const [updatedResponsible] = await db
      .update(churchResponsibles)
      .set({
        ...validatedData,
        updatedAt: new Date(),
      })
      .where(eq(churchResponsibles.id, id))
      .returning()

    if (!updatedResponsible) {
      return NextResponse.json({ error: "Responsable no encontrado" }, { status: 404 })
    }

    return NextResponse.json(updatedResponsible)
  } catch (error) {
    console.error("Error updating church responsible:", error)
    return NextResponse.json({ error: "Error al actualizar el responsable" }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    const [deletedResponsible] = await db.delete(churchResponsibles).where(eq(churchResponsibles.id, id)).returning()

    if (!deletedResponsible) {
      return NextResponse.json({ error: "Responsable no encontrado" }, { status: 404 })
    }

    return NextResponse.json({ message: "Responsable eliminado exitosamente" })
  } catch (error) {
    console.error("Error deleting church responsible:", error)
    return NextResponse.json({ error: "Error al eliminar el responsable" }, { status: 500 })
  }
}
