import { NextRequest, NextResponse } from 'next/server'
import api from '@/lib/api'
import axios from 'axios'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, string> = {}

    const page = searchParams.get('page')
    const per_page = searchParams.get('perPage') || searchParams.get('per_page')
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const date = searchParams.get('date')
    const assignee_id = searchParams.get('assignee_id')
    const category_id = searchParams.get('category_id')
    const church_id = searchParams.get('church_id')
    const sort_by = searchParams.get('sort_by')
    const sort_order = searchParams.get('sort_order')

    if (page) params.page = page
    if (per_page) params.per_page = per_page
    if (status && status !== 'all') params.status = status
    if (type && type !== 'all') params.type = type
    if (date) params.date = date
    if (assignee_id) params.assignee_id = assignee_id
    if (category_id) params.category_id = category_id
    if (church_id) params.church_id = church_id
    if (sort_by) params.sort_by = sort_by
    if (sort_order) params.sort_order = sort_order

    const { data } = await api.get('/appointments', { params })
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
    const { data } = await api.post('/appointments', body)
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: 'Error interno' }, { status: 500 })
  }
}
