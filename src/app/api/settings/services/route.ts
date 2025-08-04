import { NextResponse } from 'next/server'
import { configManager } from '@/services/configManager'

export async function GET() {
  try {
    const servicesConfig = await configManager.getServicesConfig()
    return NextResponse.json(servicesConfig)
  } catch (error) {
    console.error('Error getting services config:', error)
    return NextResponse.json(
      { error: 'Error al obtener configuración de servicios' },
      { status: 500 }
    )
  }
}