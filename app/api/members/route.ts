import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"

// Esquema de validación para miembros
const memberSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  documentType: z.enum(["cedula", "pasaporte", "cedula_extranjeria", "tarjeta_identidad", "otro"]).optional(),
  documentNumber: z.string().optional(),
  email: z.string().email("Debe ser un email válido").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  birthDate: z.string().optional(),
  gender: z.enum(["masculino", "femenino", "otro"]).optional(),
  maritalStatus: z.enum(["soltero", "casado", "divorciado", "viudo"]).optional(),
  membershipDate: z.string().min(1, "La fecha de membresía es requerida"),
  baptized: z.boolean().default(false),
  baptismDate: z.string().optional(),
  spiritualLevel: z.enum(["new_believer", "growing", "mature", "leader"]),
  isEmployee: z.boolean().default(false),
  employeeId: z.string().optional(),
  position: z.string().optional(),
  department: z.string().optional(),
  hireDate: z.string().optional(),
  salary: z.number().optional(),
  employmentStatus: z.enum(["active", "inactive", "terminated", "on_leave"]).optional(),
  skills: z.string().optional(),
  availability: z.string().optional(),
  emergencyContact: z.string().optional(),
  status: z.enum(["active", "inactive", "transferred"]).default("active"),
  notes: z.string().optional(),
})

// GET - Obtener todos los miembros
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || "all"
    const spiritualLevel = searchParams.get("spiritualLevel") || "all"
    const isEmployee = searchParams.get("isEmployee") || "all"

    // Aquí iría la lógica de base de datos
    // Por ahora retornamos datos simulados
    const mockMembers = [
      {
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
      },
      {
        id: 2,
        firstName: "María",
        lastName: "García",
        documentType: "cedula",
        documentNumber: "87654321",
        email: "maria.garcia@iglesia.com",
        phone: "+1 234 567 8901",
        address: "Avenida 456, Ciudad",
        birthDate: "1990-08-22",
        gender: "femenino",
        maritalStatus: "soltera",
        membershipDate: "2023-03-20",
        baptized: true,
        baptismDate: "2023-04-15",
        spiritualLevel: "growing",
        isEmployee: false,
        skills: "Organización, Liderazgo, Enseñanza",
        availability: "Sábados, Domingos",
        emergencyContact: "Carlos García - +1 234 567 8902",
        status: "active",
        notes: "Muy dedicada al ministerio infantil",
        createdAt: "2023-03-20T00:00:00Z",
        updatedAt: "2023-03-20T00:00:00Z",
      },
    ]

    return NextResponse.json({
      success: true,
      data: mockMembers,
      pagination: {
        page,
        limit,
        total: mockMembers.length,
        totalPages: Math.ceil(mockMembers.length / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching members:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

// POST - Crear nuevo miembro
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validar datos con Zod
    const validatedData = memberSchema.parse(body)

    // Aquí iría la lógica para guardar en base de datos
    console.log("Creating member:", validatedData)

    // Simular creación exitosa
    const newMember = {
      id: Date.now(), // En producción sería el ID de la base de datos
      ...validatedData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json(
      {
        success: true,
        data: newMember,
        message: "Miembro creado exitosamente",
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

    console.error("Error creating member:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
