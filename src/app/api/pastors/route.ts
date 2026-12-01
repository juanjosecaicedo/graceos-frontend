import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, string> = {}

    const allowed = [
      "page",
      "per_page",
      "perPage",
      "church_id",
      "status",
      "pastoral_role",
      "search",
      "sort_by",
      "sort_order",
    ]
    for (const key of allowed) {
      const val = searchParams.get(key)
      if (val && val !== "all") {
        params[key === "perPage" ? "per_page" : key] = val
      }
    }

    const { data } = await api.get("/pastors", { params })
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data } = await api.post("/pastors", body)
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 })
  }
}
