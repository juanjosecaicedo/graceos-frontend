import {NextRequest, NextResponse} from "next/server"
import {SpiritualTrackingService} from "@/services/spiritualTrackingService"
import {UserService} from "@/services/userService";

export async function GET(request: NextRequest) {

  let churchId: number | null = null
  const authUser = await UserService.auth(request)
  if (!authUser.isGlobal) {
    churchId = authUser.churchId
  }

  try {
    const data = await SpiritualTrackingService.getTracking(90, churchId)
    return NextResponse.json({data})
  } catch (error: any) {
    console.error("[spiritual-tracking] GET error:", error)
    return NextResponse.json({
      error: "Error al obtener el seguimiento espiritual",
      details: error?.message
    }, {status: 500})
  }
}
