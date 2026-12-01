import { type NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const { type, ...payload } = body ?? {}

  const endpoint =
    type === "purchase"
      ? `/invoices/${id}/send-purchase-to-siigo`
      : `/invoices/${id}/send-sale-to-siigo`

  try {
    const { data } = await api.post(endpoint, payload)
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
