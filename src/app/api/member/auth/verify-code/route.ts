import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import { MEMBER_TOKEN_COOKIE, memberTokenCookieOptions } from "@/lib/member-token-cookie"
import { laravelError } from "../laravel-error"

export async function POST(request: NextRequest) {
  try {
    const { challenge_id, code } = await request.json()
    const { data } = await api.post("/public/member/auth/verify-code", {
      challenge_id,
      code,
      device_name: "Web",
    })
    const { token, expires_at, member } = data.data

    // The token stays here: the browser only gets it as an HttpOnly cookie.
    const response = NextResponse.json({ data: member.attributes })
    response.cookies.set(MEMBER_TOKEN_COOKIE, token, memberTokenCookieOptions(new Date(expires_at)))
    return response
  } catch (error) {
    return laravelError(error)
  }
}
