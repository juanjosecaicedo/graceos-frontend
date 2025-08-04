import { NextResponse } from 'next/server'
import { ChurchConfigUtils } from '@/services/churchConfigUtils'

export async function GET() {
  try {
    const validation = await ChurchConfigUtils.validateChurchSetup()
    return NextResponse.json(validation)
  } catch (error) {
    console.error('Error validating config:', error)
    return NextResponse.json(
      { error: 'Error al validar configuración' },
      { status: 500 }
    )
  }
}