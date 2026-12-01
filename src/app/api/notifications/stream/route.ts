import { connection, type NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { getForwardHeaders } from "@/lib/api"

export async function GET(request: NextRequest) {
  await connection()
  try {
    const session = await auth()

    if (!session?.user?.access_token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const token = session.user.access_token
    const baseUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1"

    const { searchParams } = new URL(request.url)
    const lastId = searchParams.get("last_id") || request.headers.get("last-event-id")

    const streamUrl = new URL(`${baseUrl}/notifications/stream`)
    streamUrl.searchParams.set("token", token)
    if (lastId) {
      streamUrl.searchParams.set("last_id", lastId)
    }

    const forwardHeaders = await getForwardHeaders()
    const upstreamHeaders: Record<string, string> = {
      Accept: "text/event-stream",
      Authorization: `Bearer ${token}`,
      ...forwardHeaders,
    }

    if (lastId) {
      upstreamHeaders["Last-Event-ID"] = lastId
    }

    const response = await fetch(streamUrl.toString(), {
      headers: upstreamHeaders,
      cache: "no-store",
    })

    if (!response.ok) {
      return NextResponse.json(
        { message: "Failed to connect to notification stream" },
        { status: response.status }
      )
    }

    return new Response(response.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    })
  } catch (error) {
    console.error("Error in notification stream proxy:", error)
    return NextResponse.json(
      { message: "Internal server error", details: String(error) },
      { status: 500 }
    )
  }
}
