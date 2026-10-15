import { type NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const { id, itemId } = await params
  const body = await request.json()
  try {
    const { data } = await api.put(`/invoices/${id}/items/${itemId}`, body)
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const { id, itemId } = await params
  try {
    const { data } = await api.delete(`/invoices/${id}/items/${itemId}`)
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
