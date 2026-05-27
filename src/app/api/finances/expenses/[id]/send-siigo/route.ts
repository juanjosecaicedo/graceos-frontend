import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * POST /api/finances/expenses/[id]/send-siigo
 * Send expense to Siigo as a Purchase
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {

  try {
    const { id } = await params;
    const expenseId = parseInt(id);



    return NextResponse.json({
      message: "si"
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "finances/expenses/[id]/send-siigo")
  }
}
