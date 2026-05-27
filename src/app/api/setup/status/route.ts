import { NextResponse } from "next/server"
export const dynamic = 'force-dynamic'

export async function GET() {
  try {

    return NextResponse.json({}, { status: 200 })
  } catch (error) {
    return NextResponse.json({}, { status: 500 })
  }
}
