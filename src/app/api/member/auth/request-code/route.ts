import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import { laravelError } from "../laravel-error"

export async function POST(request: NextRequest) {
  try {
    const { document_number } = await request.json()
    const { data } = await api.post("/public/member/auth/request-code", { document_number })
    return NextResponse.json(data)
  } catch (error) {
    return laravelError(error)
  }
}
