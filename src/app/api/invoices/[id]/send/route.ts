import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"
import { sendInvoiceSchema } from "@/modules/invoices/validations/invoiceValidation"
import { BillingProvider } from "@/modules/invoices/types"

/**
 * POST /api/invoices/[id]/send
 * Send invoice to billing provider (Dataico/Siigo)
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {


  const body = await request.json();

  try {
    const result = sendInvoiceSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const { id } = await params;
    const invoiceId = parseInt(id);
    const provider = (result.data.provider || "dataico") as BillingProvider;


    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "invoices/[id]/send")
  }
}
