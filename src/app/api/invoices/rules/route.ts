import { type NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const params: Record<string, string | number> = {}
  if (searchParams.get("churchId")) params.church_id = Number(searchParams.get("churchId"))
  if (searchParams.get("church_id")) params.church_id = Number(searchParams.get("church_id"))

  try {
    const { data } = await api.get("/invoice-rules", { params })
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const payload = {
    ...body,
    is_active: body.is_active ?? body.active,
    church_id: body.church_id ?? body.churchId,
  }
  delete payload.active
  delete payload.churchId

  try {
    const { data } = await api.post("/invoice-rules", payload)
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
