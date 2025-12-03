import { type NextRequest, NextResponse } from "next/server"
import { InvoiceRulesRepository } from "@/modules/invoices/repositories/invoiceRulesRepository"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * POST /api/invoices/rules/[id]/toggle
 * Toggle rule active status
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const ruleId = parseInt(id);
    const rule = await InvoiceRulesRepository.toggleActive(ruleId);

    return NextResponse.json({
      data: rule,
      message: `Rule ${rule.active ? 'activated' : 'deactivated'} successfully`,
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    console.error("Error toggling rule:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
