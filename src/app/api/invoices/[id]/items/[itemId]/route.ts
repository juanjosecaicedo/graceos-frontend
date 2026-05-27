import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { invoiceItemSchema } from "@/modules/invoices/validations/invoiceItemValidation"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * PUT /api/invoices/[id]/items/[itemId]
 * Update an invoice item
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {


  const { id, itemId } = await params;
  const invoiceId = Number.parseInt(id);
  const itemIdNum = Number.parseInt(itemId);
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

    return NextResponse.json({
      data: {},
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "invoices/[id]/items/[itemId]")
  }
}

/**
 * DELETE /api/invoices/[id]/items/[itemId]
 * Delete an invoice item
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {

  const { id, itemId } = await params;
  const invoiceId = Number.parseInt(id);
  const itemIdNum = Number.parseInt(itemId);

  try {
    return NextResponse.json({
      message: "Item deleted successfully",
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "invoices/[id]/items/[itemId]")
  }
}
