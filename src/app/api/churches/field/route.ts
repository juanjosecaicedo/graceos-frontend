import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl

    const params: Record<string, string | number | string[]> = {
      page: searchParams.get('page') ?? 1,
      per_page: searchParams.get('per_page') ?? 15,
      status: "active",
      "fields[churches]": ["id", "name", "address", "district_id", "email", "color"],
    }

    const search = searchParams.get('search')
    if (search) params.search = search
    if (searchParams.has('district_id')) params.district_id = searchParams.get('district_id') as string

    const type = searchParams.get('type')
    if (type) params.type = type

    const { data } = await api.get('/churches', { params })
    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json({ message: "Internal server error", detail: e }, { status: 500 })
  }
}
