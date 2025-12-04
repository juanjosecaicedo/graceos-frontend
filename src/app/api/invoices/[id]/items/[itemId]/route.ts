import { type NextRequest, NextResponse } from "next/server"
import { InvoiceItemsRepository } from "@/modules/invoices/repositories/invoiceItemsRepository"
import { invoiceItemSchema } from "@/modules/invoices/validations/invoiceItemValidation"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * PUT /api/invoices/[id]/items/[itemId]
 * Update an invoice item
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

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

    const item = await InvoiceItemsRepository.update(itemIdNum, {
      description: result.data.description,
      quantity: String(quantity),
      unitPrice: String(unitPrice),
      sku: result.data.sku,
      subtotal: String(subtotal),
      discountRate: discountRate > 0 ? String(discountRate) : undefined,
      discountAmount: discountAmount > 0 ? String(discountAmount) : undefined,
      taxRate: taxRate > 0 ? String(taxRate) : undefined,
      taxCategory: result.data.taxCategory,
      taxAmount: taxAmount > 0 ? String(taxAmount) : undefined,
      total: String(total),
      measuringUnit: result.data.measuringUnit || "UND",
    });

    // Update invoice total
    const totals = await InvoiceItemsRepository.calculateTotals(invoiceId);
    const { invoices } = await import("@/modules/invoices/db-schema/invoices");
    const { db } = await import("@/drizzle/db");
    const { eq } = await import("drizzle-orm");

    await db.update(invoices)
      .set({
        subtotalAmount: String(totals.subtotal),
        taxAmount: String(totals.taxAmount),
        totalAmount: String(totals.total),
      })
      .where(eq(invoices.id, invoiceId));

    return NextResponse.json({
      data: item,
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    console.error("Error updating invoice item:", e);
    return NextResponse.json({
      error: "Failed to update invoice item",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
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
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const { id, itemId } = await params;
  const invoiceId = Number.parseInt(id);
  const itemIdNum = Number.parseInt(itemId);

  try {
    // Check if this is the last item
    const items = await InvoiceItemsRepository.findByInvoiceId(invoiceId);
    if (items.length <= 1) {
      return NextResponse.json({
        error: "Cannot delete the last item. Invoice must have at least one item.",
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    await InvoiceItemsRepository.delete(itemIdNum);

    // Update invoice total
    const totals = await InvoiceItemsRepository.calculateTotals(invoiceId);
    const { invoices } = await import("@/modules/invoices/db-schema/invoices");
    const { db } = await import("@/drizzle/db");
    const { eq } = await import("drizzle-orm");

    await db.update(invoices)
      .set({
        subtotalAmount: String(totals.subtotal),
        taxAmount: String(totals.taxAmount),
        totalAmount: String(totals.total),
      })
      .where(eq(invoices.id, invoiceId));

    return NextResponse.json({
      message: "Item deleted successfully",
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    console.error("Error deleting invoice item:", e);
    return NextResponse.json({
      error: "Failed to delete invoice item",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
