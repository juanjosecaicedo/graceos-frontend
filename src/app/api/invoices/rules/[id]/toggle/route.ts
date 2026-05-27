import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * POST /api/invoices/rules/[id]/toggle
 * Toggle rule active status
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {


  try {
    const { id } = await params;
    const ruleId = parseInt(id);

    return NextResponse.json({
      data: {},
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "invoices/rules/[id]/toggle")
  }
}
