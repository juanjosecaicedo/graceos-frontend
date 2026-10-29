import { NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function POST() {
  try {
    const { data } = await api.post("/2fa/setup")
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

