import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * POST /api/finances/incomes/[id]/send-siigo
 * Send income to Siigo as a Voucher
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {


  try {
    const { id } = await params;
    const incomeId = parseInt(id);


    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "finances/incomes/[id]/send-siigo")
  }
}
