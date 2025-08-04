import { NextRequest, NextResponse } from 'next/server'
import { configManager } from '@/services/configManager'

export async function GET() {
  try {
    // Obtener todas las configuraciones para el backup
    const allDefinitions = configManager.getAllDefinitions()
    const allKeys = allDefinitions.map(def => def.key)
    const allConfigs = await configManager.getMultiple(allKeys)

    const backup = {
      timestamp: new Date().toISOString(),
      version: "1.0",
      data: allConfigs
    }

    return NextResponse.json(backup)
  } catch (error) {
    console.error('Error creating backup:', error)
    return NextResponse.json(
      { error: 'Error al crear respaldo' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const backup = await request.json()

    if (!backup.data || typeof backup.data !== 'object') {
      return NextResponse.json(
        { error: 'Formato de backup inválido' },
        { status: 400 }
      )
    }

    // Restaurar configuraciones
    const success = await configManager.setMultiple(backup.data)

    return NextResponse.json({
      success,
      message: success ? 'Configuraciones restauradas exitosamente' : 'Error al restaurar configuraciones'
    })
  } catch (error) {
    console.error('Error restoring backup:', error)
    return NextResponse.json(
      { error: 'Error al restaurar respaldo' },
      { status: 500 }
    )
  }
}