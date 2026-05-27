import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { invoiceItemSchema } from "@/modules/invoices/validations/invoiceItemValidation"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * GET /api/invoices/[id]/items
 * Get all items for an invoice
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {


  const { id } = await params;
  const invoiceId = Number.parseInt(id);

  try {

    return NextResponse.json({
      data: {},
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "invoices/[id]/items")
  }
}

/**
 * POST /api/invoices/[id]/items
 * Create a new item for an invoice
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {

  const { id } = await params;
  const invoiceId = Number.parseInt(id);
  const body = await request.json();

  try {
    const result = invoiceItemSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    // Calculate item totals
    const quantity = result.data.quantity;
    const unitPrice = result.data.unitPrice;
    const discountRate = result.data.discountRate || 0;
    const taxRate = result.data.taxRate || 0;

    const subtotal = quantity * unitPrice;
    const discountAmount = subtotal * (discountRate / 100);
    const subtotalAfterDiscount = subtotal - discountAmount;
    const taxAmount = subtotalAfterDiscount * (taxRate / 100);
    const total = subtotalAfterDiscount + taxAmount;


    // Update invoice total


    // Crear item
    return NextResponse.json({
      data: {},
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return handleApiError(e, "invoices/[id]/items")
  }
}
