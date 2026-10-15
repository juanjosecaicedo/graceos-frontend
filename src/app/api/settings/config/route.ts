import { NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET() {
  try {
    const { data } = await api.get("/configurations")
    // Laravel devuelve configuraciones agrupadas por tipo — aplanar a { key: value }
    const grouped = data?.data ?? data
    const flat: Record<string, unknown> = {}
    for (const group of Object.values(grouped)) {
      if (group && typeof group === 'object') {
        Object.assign(flat, group)
      }
    }
    return NextResponse.json(flat)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
