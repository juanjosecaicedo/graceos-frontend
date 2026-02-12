import { type NextRequest, NextResponse } from "next/server"
import { siigoClient } from "@/modules/invoices/services/siigoClient"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/siigo/customers
 * Fetch customers from Siigo
 * 
 * POST /api/siigo/customers
 * Create a customer in Siigo
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "FINANCES");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const identification = searchParams.get("identification") || undefined;

    await siigoClient.initialize();
    const data = await siigoClient.getCustomers(page, pageSize, identification);

    return NextResponse.json(data);
  } catch (e) {
    console.error("Error fetching Siigo customers:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "FINANCES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    await siigoClient.initialize();
    const response = await siigoClient.createCustomer(body);

    if (response.errors && response.errors.length > 0) {
      return NextResponse.json({
        error: response.errors[0].Message,
        data: response.errors,
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    return NextResponse.json(response);
  } catch (e) {
    console.error("Error creating Siigo customer:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
