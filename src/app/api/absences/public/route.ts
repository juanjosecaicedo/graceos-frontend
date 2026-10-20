import { NextRequest, NextResponse } from "next/server"
import api from "@/lib/api"
import axios from "axios"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, string> = {}

    const allowed = [
      "page",
      "per_page",
      "perPage",
      "status",
      "category",
      "type",
      "document_number",
      "member_id",
    ]

    for (const key of allowed) {
      const val = searchParams.get(key)
      if (val && val !== "all") {
        if (key === "perPage") {
          params.per_page = val
        } else {
          params[key] = val
        }
      }
    }

    const { data } = await api.get("/public/member/absences", {
      params,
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

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || ""

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData()
      const forwardForm = new FormData()

      for (const [key, value] of form.entries()) {
        forwardForm.append(key, value)
      }

      const { data } = await api.post("/public/member/absences", forwardForm, {
        headers: {
          "Content-Type": "multipart/form-data",
          "X-Public-Api-Key": process.env.NEXT_PUBLIC_API_KEY,
        },
      })
      return NextResponse.json(data, { status: 201 })
    }

    const body = await request.json()
    const { data } = await api.post("/public/member/absences", body, {
      headers: {
        "X-Public-Api-Key": process.env.NEXT_PUBLIC_API_KEY,
      },
    })
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      })
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 })
  }
}
