import { type NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET() {
  try {
    const { data } = await api.get("/profile")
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

export async function PATCH(request: NextRequest) {
  const body = await request.json()
  try {
    const { data } = await api.patch("/profile", body)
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

export async function DELETE() {
  try {
    const { data } = await api.delete("/profile")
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
