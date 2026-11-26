import { NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"
import { MEMBER_TOKEN_COOKIE } from "@/lib/member-token-cookie"
import { laravelError } from "../laravel-error"

export async function GET() {
  try {
    const { data } = await api.get("/public/member/auth/me")
    return NextResponse.json({ data: data.data.attributes })
  } catch (error) {
    const response = laravelError(error)
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      response.cookies.delete(MEMBER_TOKEN_COOKIE)
    }
    return response
  }
}
