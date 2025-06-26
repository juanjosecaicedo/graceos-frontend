import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"

// Esquema de validación para asignación de equipos
const memberTeamSchema = z.object({
  memberId: z.number().min(1, "Debe seleccionar un miembro"),
  teamId: z.number().min(1, "Debe seleccionar un equipo"),
  role: z.string().min(1, "El rol es requerido"),
  joinDate: z.string().min(1, "La fecha de ingreso es requerida"),
  notes: z.string().optional(),
})

// POST - Asignar miembro a equipo
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validar datos con Zod
    const validatedData = memberTeamSchema.parse(body)

    // Aquí iría la lógica para guardar en base de datos
    console.log("Assigning member to team:", validatedData)

    // Simular asignación exitosa
    const newAssignment = {
      id: Date.now(),
      ...validatedData,
      isActive: true,
      createdAt: new Date().toISOString(),
    }

    return NextResponse.json(
      {
        success: true,
        data: newAssignment,
        message: "Miembro asignado al equipo exitosamente",
      },
      { status: 201 },
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: error.errors,
        },
        { status: 400 },
      )
    }

    console.error("Error assigning member to team:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

// GET - Obtener historial de equipos de un miembro
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get("memberId")

    if (!memberId) {
      return NextResponse.json({ success: false, error: "ID de miembro requerido" }, { status: 400 })
    }

    // Aquí iría la lógica de base de datos
    // Por ahora retornamos datos simulados
    const mockTeamHistory = [
      {
        id: 1,
        memberId: Number.parseInt(memberId),
        teamId: 1,
        teamName: "Alabanza",
        role: "Líder",
        joinDate: "2023-01-15",
        leaveDate: null,
        isActive: true,
        notes: "Líder principal del equipo",
        createdAt: "2023-01-15T00:00:00Z",
      },
      {
        id: 2,
        memberId: Number.parseInt(memberId),
        teamId: 2,
        teamName: "Sonido",
        role: "Miembro",
        joinDate: "2023-06-01",
        leaveDate: null,
        isActive: true,
        notes: "Apoyo técnico",
        createdAt: "2023-06-01T00:00:00Z",
      },
    ]

    return NextResponse.json({
      success: true,
      data: mockTeamHistory,
    })
  } catch (error) {
    console.error("Error fetching team history:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
