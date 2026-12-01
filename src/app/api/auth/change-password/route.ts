import { type NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const payload = {
      current_password: body.current_password ?? body.currentPassword,
      new_password: body.new_password ?? body.newPassword,
      new_password_confirmation:
        body.new_password_confirmation ??
        body.confirmPassword ??
        body.newPasswordConfirmation ??
        body.confirm_password,
    }
    const { data } = await api.patch("/profile/password", payload)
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
