import { NextResponse } from "next/server"
import { SetupService } from "@/services/setupService"
import { setupFormSchema } from "@/modules/setup/validations/setupFormValidation"

export async function POST(request: Request) {
  try {
    // Check if it's already configured to prevent re-setup
    const isConfigured = await SetupService.isConfigured()
    if (isConfigured) {
      return NextResponse.json(
        { message: "La aplicación ya está configurada" },
        { status: 400 }
      )
    }

    const body = await request.json()
    const validatedData = setupFormSchema.parse(body)

    await SetupService.performSetup(validatedData)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Setup API Error:", error)
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Datos inválidos", errors: error.errors }, { status: 400 })
    }
    return NextResponse.json(
      { message: error.message || "Error interno del servidor" },
      { status: 500 }
    )
  }
}
