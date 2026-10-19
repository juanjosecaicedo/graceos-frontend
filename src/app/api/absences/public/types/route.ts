import { NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET() {
  try {
    const { data } = await api.get("/public/member/absences/types", {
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
