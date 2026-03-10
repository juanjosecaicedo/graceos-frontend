import { NextRequest, NextResponse } from "next/server"
import { SpiritualTrackingService } from "@/services/spiritualTrackingService"

export async function GET(request: NextRequest) {

  try {
    const data = await SpiritualTrackingService.getTracking(90, request)
    return NextResponse.json({ data })
  } catch (error: any) {
    console.error("[spiritual-tracking] GET error:", error)
    return NextResponse.json({
      error: "Error al obtener el seguimiento espiritual",
      details: error?.message
    }, { status: 500 })
  }
}
