import { NextResponse } from "next/server"
import { SetupService } from "@/services/setupService"

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const isConfigured = await SetupService.isConfigured()
    return NextResponse.json({ isConfigured })
  } catch (error) {
    return NextResponse.json({ isConfigured: false }, { status: 500 })
  }
}
