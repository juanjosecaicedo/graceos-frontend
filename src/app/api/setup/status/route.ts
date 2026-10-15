import { NextResponse } from "next/server"

export async function GET() {
  try {

    return NextResponse.json({}, { status: 200 })
  } catch {
    return NextResponse.json({}, { status: 500 })
  }
}
