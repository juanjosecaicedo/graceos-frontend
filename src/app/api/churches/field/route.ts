import { NextResponse } from "next/server"
import api from "@/lib/api"

export async function GET() {
  try {
    const params: Record<string, any> = {
      page: 1,
      per_page: 100,
      status: "active",
      "fields[churches]": ["id", "name", "address", "district_id", "email"],
    }

    const { data } = await api.get('/churches', { params })
    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json({ message: "Internal server error", detail: e }, { status: 500 })
  }
}
