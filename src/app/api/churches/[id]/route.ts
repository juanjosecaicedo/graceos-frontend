import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db/connection"
import { churches } from "@/drizzle/schema/churches"
import { churchFormSchema } from "@/lib/validations"
import { eq } from "drizzle-orm"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    const [church] = await db.select().from(churches).where(eq(churches.id, id))

    if (!church) {
      return NextResponse.json({ error: "Iglesia no encontrada" }, { status: 404 })
    }

    return NextResponse.json(church)
  } catch (error) {
    console.error("Error fetching church:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()
    const validatedData = churchFormSchema.parse(body)

    const [updatedChurch] = await db
      .update(churches)
      .set({
        ...validatedData,
        updatedAt: new Date(),
      })
      .where(eq(churches.id, id))
      .returning()

    if (!updatedChurch) {
      return NextResponse.json({ error: "Iglesia no encontrada" }, { status: 404 })
    }

    return NextResponse.json(updatedChurch)
  } catch (error) {
    console.error("Error updating church:", error)
    return NextResponse.json({ error: "Error al actualizar la iglesia" }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    const [deletedChurch] = await db.delete(churches).where(eq(churches.id, id)).returning()

    if (!deletedChurch) {
      return NextResponse.json({ error: "Iglesia no encontrada" }, { status: 404 })
    }

    return NextResponse.json({ message: "Iglesia eliminada exitosamente" })
  } catch (error) {
    console.error("Error deleting church:", error)
    return NextResponse.json({ error: "Error al eliminar la iglesia" }, { status: 500 })
  }
}
