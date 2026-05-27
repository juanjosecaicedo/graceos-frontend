import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"
import { createInvoiceRuleSchema } from "@/modules/invoices/validations/invoiceValidation"

/**
 * GET /api/invoices/rules
 * Get all invoice rules
 */
export async function GET(request: NextRequest) {


  const { searchParams } = new URL(request.url);
  const churchId = searchParams.get('churchId');

  try {
    let rules;
    return NextResponse.json({}, {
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

    return NextResponse.json({}, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return handleApiError(e, "invoices/rules")
  }
}
