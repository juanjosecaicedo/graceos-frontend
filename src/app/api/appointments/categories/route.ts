import { NextRequest, NextResponse } from 'next/server'
import api from '@/lib/api'
import axios from 'axios'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, string> = {}
    const page = searchParams.get('page')
    const per_page = searchParams.get('perPage') || searchParams.get('per_page')
    const is_active = searchParams.get('is_active')
    const search = searchParams.get('search')
    if (page) params.page = page
    if (per_page) params.per_page = per_page
    if (is_active !== null) params.is_active = is_active
    if (search) params.search = search
    const { data } = await api.get('/appointments/categories', { params })
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data } = await api.post('/appointments/categories', body)
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
