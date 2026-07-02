import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, string> = {}

    if (searchParams.get("page")) params.page = searchParams.get("page")!
    if (searchParams.get("per_page")) params.per_page = searchParams.get("per_page")!
    if (searchParams.get("search")) params.search = searchParams.get("search")!
    if (searchParams.get("church_id")) params.church_id = searchParams.get("church_id")!

    const { data } = await api.get("/expenses/not-invoiced", { params })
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
