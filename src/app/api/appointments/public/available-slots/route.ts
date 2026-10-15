import { NextRequest, NextResponse } from 'next/server'
import api from '@/lib/api'
import axios from 'axios'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const assignee_id = searchParams.get('assignee_id')
    const params: Record<string, string> = {}

    if (date) params.date = date
    if (assignee_id) params.assignee_id = assignee_id

    const { data } = await api.get('/public/member/appointments/available-slots', {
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