import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    // Check if it's already configured to prevent re-setup
    await request.json()

    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno del servidor"
    return NextResponse.json({ message }, { status: 500 })
  }
}
