import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"

// Esquema de validación para actualización de miembros
const updateMemberSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres").optional(),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres").optional(),
  documentType: z.enum(["cedula", "pasaporte", "cedula_extranjeria", "tarjeta_identidad", "otro"]).optional(),
  documentNumber: z.string().optional(),
  email: z.string().email("Debe ser un email válido").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  birthDate: z.string().optional(),
  gender: z.enum(["masculino", "femenino", "otro"]).optional(),
  maritalStatus: z.enum(["soltero", "casado", "divorciado", "viudo"]).optional(),
  membershipDate: z.string().optional(),
  baptized: z.boolean().optional(),
  baptismDate: z.string().optional(),
  spiritualLevel: z.enum(["new_believer", "growing", "mature", "leader"]).optional(),
  isEmployee: z.boolean().optional(),
  employeeId: z.string().optional(),
  position: z.string().optional(),
  department: z.string().optional(),
  hireDate: z.string().optional(),
  salary: z.number().optional(),
  employmentStatus: z.enum(["active", "inactive", "terminated", "on_leave"]).optional(),
  skills: z.string().optional(),
  availability: z.string().optional(),
  emergencyContact: z.string().optional(),
  status: z.enum(["active", "inactive", "transferred"]).optional(),
  notes: z.string().optional(),
})

// GET - Obtener miembro por ID
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "ID de miembro inválido" }, { status: 400 })
    }

    // Aquí iría la lógica de base de datos
    // Por ahora retornamos datos simulados
    const mockMember = {
      id: 1,
      firstName: "Juan",
      lastName: "Pérez",
      documentType: "cedula",
      documentNumber: "12345678",
      email: "juan.perez@iglesia.com",
      phone: "+1 234 567 8900",
      address: "Calle 123, Ciudad",
      birthDate: "1985-05-15",
      gender: "masculino",
      maritalStatus: "casado",
      membershipDate: "2023-01-15",
      baptized: true,
      baptismDate: "2023-02-20",
      spiritualLevel: "mature",
      isEmployee: true,
      employeeId: "EMP001",
      position: "Coordinador de Música",
      department: "Ministerio de Alabanza",
      hireDate: "2023-01-15",
      salary: 2500.0,
      employmentStatus: "active",
      skills: "Guitarra, Canto, Liderazgo",
      availability: "Domingos, Miércoles",
      emergencyContact: "María Pérez - +1 234 567 8901",
      status: "active",
      notes: "Líder comprometido con gran corazón pastoral",
      createdAt: "2023-01-15T00:00:00Z",
      updatedAt: "2023-01-15T00:00:00Z",
    }

    if (id !== mockMember.id) {
      return NextResponse.json({ success: false, error: "Miembro no encontrado" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: mockMember,
    })
  } catch (error) {
    console.error("Error fetching member:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

// PUT - Actualizar miembro
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "ID de miembro inválido" }, { status: 400 })
    }

    const body = await request.json()

    // Validar datos con Zod
    const validatedData = updateMemberSchema.parse(body)

    // Aquí iría la lógica para actualizar en base de datos
    console.log("Updating member:", id, validatedData)

    // Simular actualización exitosa
    const updatedMember = {
      id,
      ...validatedData,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      data: updatedMember,
      message: "Miembro actualizado exitosamente",
    })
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

    console.error("Error updating member:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

// DELETE - Eliminar miembro
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "ID de miembro inválido" }, { status: 400 })
    }

    // Aquí iría la lógica para eliminar de base de datos
    console.log("Deleting member:", id)

    return NextResponse.json({
      success: true,
      message: "Miembro eliminado exitosamente",
    })
  } catch (error) {
    console.error("Error deleting member:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
