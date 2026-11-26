import { NextResponse } from "next/server"
import axios from "axios"

export function laravelError(error: unknown) {
  if (axios.isAxiosError(error)) {
    return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
  }
  return NextResponse.json({ message: "Internal Server Error" }, { status: 500 })
}
