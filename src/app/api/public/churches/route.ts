import { NextRequest, NextResponse } from "next/server"
import { HTTP_STATUS } from "@/lib/http-status"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const { data } = await api.get('/public/churches', {
      params: Object.fromEntries(searchParams),
      headers: {
        'X-Public-Api-Key': process.env.NEXT_PUBLIC_API_KEY
      }
    })

    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? HTTP_STATUS.INTERNAL_SERVER_ERROR,
      })
    }

    return NextResponse.json({ message: 'Internal server error' }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
