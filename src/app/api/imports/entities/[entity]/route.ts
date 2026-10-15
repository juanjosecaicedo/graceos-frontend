import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ entity: string }> }
) {
  const { entity } = await params
  try {
    const form = await request.formData()
    const file = form.get('file') as File | null

    const forwardForm = new FormData()
    if (file) forwardForm.append('file', file)

    const { data } = await api.post(`/imports/entities/${entity}`, forwardForm, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
