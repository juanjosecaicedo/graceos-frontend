import { NextResponse } from "next/server"
import { SetupService } from "@/services/setupService"
import { configManager } from "@/services/configManager"

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const isConfigured = await SetupService.isConfigured()
    const language = await configManager.getString('system_language') || 'es'
    return NextResponse.json({ isConfigured, language })
  } catch (error) {
    return NextResponse.json({ isConfigured: false }, { status: 500 })
  }
}
