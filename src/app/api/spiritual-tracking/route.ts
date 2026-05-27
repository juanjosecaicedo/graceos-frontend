import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {

  try {

    return NextResponse.json({})
  } catch (error: any) {
    console.error("[spiritual-tracking] GET error:", error)
    return NextResponse.json({
      error: "Error al obtener el seguimiento espiritual",
      details: error?.message
    }, { status: 500 })
  }
}
