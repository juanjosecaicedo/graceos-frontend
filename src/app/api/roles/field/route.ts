import { NextResponse } from "next/server"
import api from "@/lib/api"

export async function GET() {
  try {
    const params: Record<string, string | number | string[]> = {
      page: 1,
      per_page: 100,
      "fields[roles]": ["id", "name"],
    }

    const { data } = await api.get('/roles', { params })
    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json({ message: "Internal server error", detail: e }, { status: 500 })
  }
}