import { NextRequest, NextResponse } from "next/server";


export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { to, subject, message } = body

    if (!to || !subject || !message) {
      return NextResponse.json({ message: "Faltan campos obligatorios" }, { status: 400 })
    }

    // Enviar email de prueba


    return NextResponse.json({})
  } catch (error: any) {
    return NextResponse.json({ message: "Error inesperado", error: error.message }, { status: 500 })
  }
}
