import { NextResponse } from "next/server"

const LARAVEL_API = process.env.NEXT_PUBLIC_LARAVEL_API_URL ?? "http://localhost/api/v1"

export async function GET() {
  try {
    const response = await fetch(`${LARAVEL_API}/configurations`, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: 300 }, // cache 5 minutes on the server
    })

    if (!response.ok) {
      return NextResponse.json({ error: "Error fetching configurations" }, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching configurations from Laravel:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
