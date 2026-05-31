import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  try {
    const response = await api.get("/export", {
      params: Object.fromEntries(searchParams),
      responseType: "arraybuffer",
    })

    const contentType = (response.headers["content-type"] as string) || "text/csv; charset=UTF-8"
    const contentDisposition =
      (response.headers["content-disposition"] as string) ||
      `attachment; filename="export.csv"`

    return new NextResponse(response.data as ArrayBuffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": contentDisposition,
      },
    })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
