import { type NextRequest, NextResponse } from "next/server"
import { InvoiceRulesRepository } from "@/modules/invoices/repositories/invoiceRulesRepository"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/invoices/rules/[id]
 * Get a single rule by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const ruleId = parseInt(id);
    const rule = await InvoiceRulesRepository.findById(ruleId);

    if (!rule) {
      return NextResponse.json({
        error: "Rule not found",
      }, {
        status: HTTP_STATUS.NOT_FOUND
      });
    }

    return NextResponse.json({
      data: rule,
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    console.error("Error fetching rule:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}

/**
 * PUT /api/invoices/rules/[id]
 * Update a rule
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  try {
    const { id } = await params;
    const ruleId = parseInt(id);
    const serialized = InvoiceRulesRepository.serializeRule(body);
    const rule = await InvoiceRulesRepository.update(ruleId, serialized as any);

    return NextResponse.json({
      data: rule,
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    console.error("Error updating rule:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}

/**
 * DELETE /api/invoices/rules/[id]
 * Delete a rule
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const ruleId = parseInt(id);
    await InvoiceRulesRepository.delete(ruleId);

    return NextResponse.json({
      message: "Rule deleted successfully",
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    console.error("Error deleting rule:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
