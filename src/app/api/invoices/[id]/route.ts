import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { updateInvoiceSchema } from "@/modules/invoices/validations/invoiceValidation"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * GET /api/invoices/[id]
 * Get a single invoice by ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {


  const id = Number.parseInt(params.id);

  return NextResponse.json({});
}

/**
 * PUT /api/invoices/[id]
 * Update a invoice
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();

  try {
    const result = updateInvoiceSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    // Format dates if present

    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "invoices/[id]")
  }
}

/**
 * DELETE /api/invoices/[id]
 * Delete a invoice
 */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {


  const { id } = await params;

  try {
    return NextResponse.json({});
  } catch (e) {
    return handleApiError(e, "invoices/[id]")
  }
}
