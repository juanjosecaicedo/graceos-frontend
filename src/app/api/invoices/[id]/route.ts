import { type NextRequest, NextResponse } from "next/server"
import { InvoiceService as service } from "@/modules/invoices/services/invoiceService"
import { updateInvoiceSchema } from "@/modules/invoices/validations/invoiceValidation"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"
import { format } from "date-fns"

/**
 * GET /api/invoices/[id]
 * Get a single invoice by ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id);
  const invoice = await service.show(id);
  return NextResponse.json(invoice);
}

/**
 * PUT /api/invoices/[id]
 * Update a invoice
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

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
    const updateData: any = {
      ...result.data,
      dueDate: result.data.dueDate ? new Date(format(new Date(result.data.dueDate), 'yyyy-MM-dd')) : undefined,
    };

    const invoice = await service.update(Number.parseInt(id), updateData, { request, userId: (auth as any).userId });

    // If update returns empty array, fetch the updated invoice
    const updatedInvoice = invoice && invoice.length > 0 ? invoice[0] : await service.show(Number.parseInt(id));

    return NextResponse.json(updatedInvoice, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}

/**
 * DELETE /api/invoices/[id]
 * Delete a invoice
 */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const { id } = await params;

  try {
    const result = await service.destroy(Number.parseInt(id), { request, userId: (auth as any).userId });
    return NextResponse.json({
      result
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}
