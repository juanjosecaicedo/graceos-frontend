import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, string> = {}
    const absentable_type = searchParams.get("absentable_type")
    const absentable_id = searchParams.get("absentable_id")
    if (absentable_type) params.absentable_type = absentable_type
    if (absentable_id) params.absentable_id = absentable_id

    const { data } = await api.get("/absences/vacation-balance", { params })
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
