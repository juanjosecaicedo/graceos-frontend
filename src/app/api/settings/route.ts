import {NextRequest, NextResponse} from 'next/server'
import {configManager} from '@/services/configManager'
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET(request: NextRequest) {
  try {
    const {searchParams} = new URL(request.url)
    const keys = searchParams.get('keys')
    const status = {
      status: HTTP_STATUS.OK,
    }

    if (keys) {
      // Obtener múltiples configuraciones
      const keyArray = keys.split(',')
      const config = await configManager.getMultiple(keyArray)
      return NextResponse.json({
        data: config,
      }, status)
    } else {
      // Obtener todas las definiciones disponibles
      const definitions = configManager.getAllDefinitions()
      return NextResponse.json({
        data: definitions,
      }, status)
    }
  } catch (error) {
    return NextResponse.json(
      {error: 'Error al obtener configuración'},
      {status: HTTP_STATUS.INTERNAL_SERVER_ERROR}
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {action, data} = body

    switch (action) {
      case 'setMultiple':
        const success = await configManager.setMultiple(data)
        return NextResponse.json({success})

      case 'initializeDefaults':
        await configManager.initializeDefaults()
        return NextResponse.json({success: true})

      case 'clearCache':
        configManager.clearCache()
        return NextResponse.json({success: true})

      default:
        return NextResponse.json(
          {error: 'Acción no válida'},
          {status: 400}
        )
    }
  } catch (error) {
    console.error('Error setting config:', error)
    return NextResponse.json(
      {error: 'Error al guardar configuración'},
      {status: 500}
    )
  }
}
