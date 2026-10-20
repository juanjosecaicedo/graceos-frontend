import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const queryParams: Record<string, string> = {}

    const member_id = searchParams.get("member_id")
    const document_number = searchParams.get("document_number")

    if (member_id) queryParams.member_id = member_id
    if (document_number) queryParams.document_number = document_number

    const { data } = await api.delete(`/public/member/absences/${id}/cancel`, {
      params: queryParams,
      headers: {
        "X-Public-Api-Key": process.env.NEXT_PUBLIC_API_KEY,
      },
    })

    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      })
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 })
  }
}
