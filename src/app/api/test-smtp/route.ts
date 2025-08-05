import {NextRequest, NextResponse} from "next/server";
import {ChurchEmailUtils} from "@/lib/churchEmailUtils";
import {emailManager} from "@/services/emailManager";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { to, subject, message } = body

    if (!to || !subject || !message) {
      return NextResponse.json({ message: "Faltan campos obligatorios" }, { status: 400 })
    }

    // Enviar email de prueba
    const result = await emailManager.sendEmail({
      to,
      subject,
      text: message,
      html: `<p>${message}</p>`,
    })

    if (!result.success) {
      return NextResponse.json(
        { message: "Error al enviar el correo", error: result.error },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: "Correo enviado con éxito", messageId: result.messageId })
  } catch (error: any) {
    return NextResponse.json({ message: "Error inesperado", error: error.message }, { status: 500 })
  }
}
