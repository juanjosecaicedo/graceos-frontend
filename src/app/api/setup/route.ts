import { NextResponse } from "next/server"
import { setupFormSchema } from "@/modules/setup/validations/setupFormValidation"

export async function POST(request: Request) {
  try {
    // Check if it's already configured to prevent re-setup


    const body = await request.json()


    return NextResponse.json({ success: true })
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Datos inválidos", errors: error.errors }, { status: 400 })
    }
    return NextResponse.json(
      { message: error.message || "Error interno del servidor" },
      { status: 500 }
    )
  }
}
