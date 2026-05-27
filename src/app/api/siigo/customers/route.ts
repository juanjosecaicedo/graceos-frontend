import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * GET /api/siigo/customers
 * Fetch customers from Siigo
 * 
 * POST /api/siigo/customers
 * Create a customer in Siigo
 */
export async function GET(request: NextRequest) {


  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const identification = searchParams.get("identification") || undefined;
    return NextResponse.json({});
  } catch (e) {
    return handleApiError(e, "siigo/customers")
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    return NextResponse.json({});
  } catch (e) {
    return handleApiError(e, "siigo/customers")
  }
}
