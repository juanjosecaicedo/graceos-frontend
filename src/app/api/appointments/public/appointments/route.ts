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
    const sort_by = searchParams.get('sort_by')
    const sort_order = searchParams.get('sort_order')
    const document_number = searchParams.get('document_number')
    const member_id = searchParams.get('member_id')

    if (page) params.page = page
    if (per_page) params.per_page = per_page
    if (status && status !== 'all') params.status = status
    if (type && type !== 'all') params.type = type
    if (date) params.date = date
    if (document_number) params.document_number = document_number
    if (member_id) params.member_id = member_id
    if (sort_by) params.sort_by = sort_by
    if (sort_order) params.sort_order = sort_order

    const { data } = await api.get('/public/member/appointments', {
      params,
      headers: {
        'X-Public-Api-Key': process.env.NEXT_PUBLIC_API_KEY
      }
    })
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
    const { data } = await api.post('/public/member/appointments', body, {
      headers: {
        'X-Public-Api-Key': process.env.NEXT_PUBLIC_API_KEY
      }
    })
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: 'Error interno' }, { status: 500 })
  }
}
