import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ entity: string }> }
) {
  const { entity } = await params
  const { searchParams } = new URL(request.url)
  const format = searchParams.get('format') || 'xlsx'

  try {
    const response = await api.get(`/imports/entities/${entity}/template`, {
      params: { format },
      responseType: 'arraybuffer',
    })

    const contentType = (response.headers['content-type'] as string) || 'application/octet-stream'
    const contentDisposition =
      (response.headers['content-disposition'] as string) ||
      `attachment; filename="${entity}-template.${format}"`

    const buffer = Buffer.from(response.data as ArrayBuffer)

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': contentDisposition,
        'Content-Length': String(buffer.byteLength),
      },
    })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
