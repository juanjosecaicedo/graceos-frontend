import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, string> = {}

    const page = searchParams.get("page")
    const per_page = searchParams.get("perPage") || searchParams.get("per_page")
    const search = searchParams.get("search")
    const service_id = searchParams.get("service_id")
    const event_id = searchParams.get("event_id")
    const member_id = searchParams.get("member_id")
    const church_id = searchParams.get("church_id") || searchParams.get("churchId")

    if (page) params.page = page
    if (per_page) params.per_page = per_page
    if (search) params.search = search
    if (service_id) params.service_id = service_id
    if (event_id) params.event_id = event_id
    if (member_id) params.member_id = member_id
    if (church_id) params.church_id = church_id

    const { data } = await api.get("/attendances", { params })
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data } = await api.post("/attendances", body)
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
