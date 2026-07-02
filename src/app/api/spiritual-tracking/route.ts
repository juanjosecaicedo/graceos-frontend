import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, string> = {}

    const church_id = searchParams.get("church_id")
    const page = searchParams.get("page")
    const per_page = searchParams.get("per_page")
    const search = searchParams.get("search")

    if (church_id) params.church_id = church_id
    if (page) params.page = page
    if (per_page) params.per_page = per_page
    if (search) params.search = search

    const { data } = await api.get("/members/spiritual-tracking", { params })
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
