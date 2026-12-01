import { type NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json().catch(() => ({}))
  try {
    const { data } = await api.post(`/expenses/${id}/send-to-siigo`, body)
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}

