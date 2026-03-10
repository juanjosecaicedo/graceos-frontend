import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { InvoiceRulesRepository } from "@/modules/invoices/repositories/invoiceRulesRepository"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"
import { createInvoiceRuleSchema } from "@/modules/invoices/validations/invoiceValidation"

/**
 * GET /api/invoices/rules
 * Get all invoice rules
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const churchId = searchParams.get('churchId');

  try {
    let rules;
    if (churchId) {
      rules = await InvoiceRulesRepository.findByChurchId(parseInt(churchId));
    } else {
      rules = await InvoiceRulesRepository.findAll();
    }

    return NextResponse.json({
      data: rules,
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "invoices/rules")
  }
}

/**
 * POST /api/invoices/rules
 * Create a new invoice rule
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  try {
    const result = createInvoiceRuleSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const serialized = InvoiceRulesRepository.serializeRule(result.data as any);
    const rule = await InvoiceRulesRepository.create(serialized as any);

    return NextResponse.json({
      data: rule,
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return handleApiError(e, "invoices/rules")
  }
}
