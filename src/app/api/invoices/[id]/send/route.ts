import { type NextRequest, NextResponse } from "next/server"
import { InvoiceService } from "@/modules/invoices/services/invoiceService"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"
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
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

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

    const sendResult = await InvoiceService.sendToProvider(invoiceId, provider, {
      sendEmail: result.data.sendEmail,
      emailAddresses: result.data.emailAddresses,
    });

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
    console.error("Error sending invoice:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
