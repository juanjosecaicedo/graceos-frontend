import { NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"
import { MEMBER_TOKEN_COOKIE } from "@/lib/member-token-cookie"
import { laravelError } from "../laravel-error"

export async function POST() {
  try {
    await api.post("/public/member/auth/logout")
  } catch (error) {
    // Another site must not be able to sign the member out.
    if (axios.isAxiosError(error) && error.response?.status === 403) {
      return laravelError(error)
    }
    // Otherwise sign out here even if Laravel already rejects the token.
  }
  const response = NextResponse.json({ ok: true })
  response.cookies.delete(MEMBER_TOKEN_COOKIE)
  return response
}
