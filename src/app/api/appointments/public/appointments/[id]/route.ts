import { NextRequest, NextResponse } from 'next/server'
import api from '@/lib/api'
import axios from 'axios'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const document_number = searchParams.get('document_number')

    const queryParams: Record<string, string> = {}
    if (document_number) queryParams.document_number = document_number

    const { data } = await api.get(`/public/member/appointments/${id}`, {
      params: queryParams,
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const document_number = searchParams.get('document_number')

    const queryParams: Record<string, string> = {}
    if (document_number) queryParams.document_number = document_number

    const { data } = await api.delete(`/public/member/appointments/${id}/cancel`, {
      params: queryParams,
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
