import { type NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    let isActive: boolean | undefined
    try {
      const body = await request.json()
      if (typeof body?.is_active === "boolean") {
        isActive = body.is_active
      } else if (typeof body?.active === "boolean") {
        isActive = body.active
      }
    } catch {
      // Body may be empty
    }

    if (isActive === undefined) {
      const { data: current } = await api.get(`/invoice-rules/${id}`)
      const currentActive =
        current?.data?.attributes?.is_active ?? current?.data?.is_active ?? false
      isActive = !currentActive
    }

    const { data } = await api.put(`/invoice-rules/${id}`, { is_active: isActive })
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
