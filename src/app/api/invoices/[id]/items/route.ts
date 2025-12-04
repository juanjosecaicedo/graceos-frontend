import { type NextRequest, NextResponse } from "next/server"
import { InvoiceItemsRepository } from "@/modules/invoices/repositories/invoiceItemsRepository"
import { invoiceItemSchema } from "@/modules/invoices/validations/invoiceItemValidation"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/invoices/[id]/items
 * Get all items for an invoice
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const invoiceId = Number.parseInt(id);

  try {
    const items = await InvoiceItemsRepository.findByInvoiceId(invoiceId);

    return NextResponse.json({
      data: items,
    }, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    console.error("Error fetching invoice items:", e);
    return NextResponse.json({
      error: "Failed to fetch invoice items",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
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
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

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

    const item = await InvoiceItemsRepository.create({
      invoiceId,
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
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    console.error("Error creating invoice item:", e);
    return NextResponse.json({
      error: "Failed to create invoice item",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
