import { NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

function parseValue(value: unknown): unknown {
  if (typeof value !== "string") return value
  if (value === "true") return true
  if (value === "false") return false
  if (value.startsWith("{") || value.startsWith("[")) {
    try { return JSON.parse(value) } catch { }
  }
  return value
}

export async function GET() {
  try {
    const { data } = await api.get("/configurations")
    const raw = (data?.data ?? data ?? {}) as Record<string, unknown>
    const configurations: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(raw)) {
      configurations[key] = parseValue(value)
    }
    return NextResponse.json(configurations)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
