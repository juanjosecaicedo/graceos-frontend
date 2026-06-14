import { type NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const params: Record<string, string | number> = {}
  if (searchParams.get("page")) params.page = Number(searchParams.get("page"))
  if (searchParams.get("perPage")) params.per_page = Number(searchParams.get("perPage"))
  if (searchParams.get("search")) params.search = searchParams.get("search")!
  if (searchParams.get("status")) params.status = searchParams.get("status")!
  if (searchParams.get("provider")) params.provider = searchParams.get("provider")!
  if (searchParams.get("type")) params.type = searchParams.get("type")!
  if (searchParams.get("church_id")) params.church_id = Number(searchParams.get("church_id"))

  try {
    const { data } = await api.get("/invoices", { params })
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
  try {
    const { data } = await api.post("/invoices", body)
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
