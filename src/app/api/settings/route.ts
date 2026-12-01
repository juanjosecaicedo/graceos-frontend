import { NextRequest, NextResponse } from 'next/server'
import api from '@/lib/api'
import axios from 'axios'

function parseValue(value: unknown): unknown {
  if (typeof value !== 'string') return value
  if (value === 'true') return true
  if (value === 'false') return false
  if (value.startsWith('{') || value.startsWith('[')) {
    try { return JSON.parse(value) } catch { }
  }
  return value
}

async function fetchConfigurations(): Promise<Record<string, unknown>> {
  const { data } = await api.get('/configurations')
  const raw = (data?.data ?? data ?? {}) as Record<string, unknown>
  const configurations: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(raw)) {
    configurations[key] = parseValue(value)
  }
  return configurations
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const keys = searchParams.get('keys')

    const configurations = await fetchConfigurations()

    if (keys) {
      const keyArray = keys.split(',').map(k => k.trim())
      const filtered: Record<string, unknown> = {}
      for (const key of keyArray) {
        if (key in configurations) {
          filtered[key] = configurations[key]
        }
      }
      return NextResponse.json({ data: filtered })
    }

    return NextResponse.json({ data: configurations })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ error: 'Error al obtener configuración' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, data } = body

    if (action === 'setMultiple' && data) {
      const settings: Record<string, string> = {}
      for (const [key, value] of Object.entries(data)) {
        settings[key] = typeof value === 'object' && value !== null
          ? JSON.stringify(value)
          : String(value ?? '')
      }
      await api.post('/configurations', { settings })
      return NextResponse.json({ success: true })
    }

    // initializeDefaults y clearCache no tienen equivalente en Laravel
    if (action === 'initializeDefaults' || action === 'clearCache') {
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ error: 'Error al guardar configuración' }, { status: 500 })
  }
}
