import { NextResponse } from 'next/server'
import api from '@/lib/api'
import axios from 'axios'

const SERVICE_KEYS = ['services_sunday_time', 'services_midweek_time', 'services_prayer_time']

export async function GET() {
  try {
    const { data } = await api.get('/configurations')
    const grouped = data?.data ?? data
    const flat: Record<string, any> = {}
    for (const group of Object.values(grouped)) {
      if (group && typeof group === 'object') {
        Object.assign(flat, group)
      }
    }
    const services: Record<string, any> = {}
    for (const key of SERVICE_KEYS) {
      services[key] = flat[key] ?? null
    }
    return NextResponse.json({ data: services })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ error: 'Error al obtener configuración de servicios' }, { status: 500 })
  }
}
