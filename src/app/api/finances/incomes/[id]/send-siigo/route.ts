import { type NextRequest, NextResponse } from "next/server"
import { IncomeService } from "@/modules/incomes/services/incomeService"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * POST /api/finances/incomes/[id]/send-siigo
 * Send income to Siigo as a Voucher
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "FINANCES");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const incomeId = parseInt(id);

    const sendResult = await IncomeService.sendToSiigo(incomeId);

    if (!sendResult.success) {
      return NextResponse.json({
        error: sendResult.message,
        data: sendResult.data,
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    return NextResponse.json({
      message: sendResult.message,
      data: sendResult.data,
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    console.error("Error sending income to Siigo:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
