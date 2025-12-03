import { type NextRequest, NextResponse } from "next/server"
import { InvoiceService as service } from "@/modules/invoices/services/invoiceService"
import { updateInvoiceSchema } from "@/modules/invoices/validations/invoiceValidation"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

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

    const invoice = await service.update(Number.parseInt(id), result.data, { request, userId: (auth as any).userId });

    return NextResponse.json(invoice[0], {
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
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id);

  try {
    const result = await service.destroy(id, { request, userId: (auth as any).userId });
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
