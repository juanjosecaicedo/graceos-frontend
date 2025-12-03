import { type NextRequest, NextResponse } from "next/server"
import {
  createInvoiceSchema,
  invoicesQuerySchema,
  generateFromExpenseSchema,
  sendInvoiceSchema
} from "@/modules/invoices/validations/invoiceValidation"
import { InvoiceService } from "@/modules/invoices/services/invoiceService"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * POST /api/invoices
 * Create a new invoice or generate from expense
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  try {
    // Check if this is a generate from expense request
    if (body.expenseId) {
      const result = generateFromExpenseSchema.safeParse(body);
      if (!result.success) {
        return NextResponse.json({
          error: result.error.format(),
        }, {
          status: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const invoiceResult = await InvoiceService.generateFromExpense(
        result.data.expenseId,
        {
          applyRules: result.data.applyRules,
          sendImmediately: result.data.sendImmediately,
          churchId: result.data.churchId,
        }
      );

      if (!invoiceResult.success) {
        return NextResponse.json({
          error: invoiceResult.message,
          errors: invoiceResult.errors,
        }, {
          status: HTTP_STATUS.BAD_REQUEST,
        });
      }

      return NextResponse.json({
        data: invoiceResult.invoice,
        message: "Invoice generated successfully",
      }, {
        status: HTTP_STATUS.CREATED
      });
    }

    // Regular invoice creation
    const result = createInvoiceSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    // Create invoice with items if provided
    let invoice;
    if (result.data.items && result.data.items.length > 0) {
      const invoiceData = {
        churchId: result.data.churchId,
        commercialUserId: result.data.commercialUserId,
        issueDate: result.data.issueDate,
        dueDate: result.data.dueDate,
        totalAmount: result.data.totalAmount,
        customerName: result.data.customerName,
        customerIdentification: result.data.customerIdentification,
        customerEmail: result.data.customerEmail,
        notes: result.data.notes,
        internalNotes: result.data.internalNotes,
        prefix: result.data.prefix,
        status: "draft",
      };

      invoice = await InvoiceService.createWithItems(invoiceData as any, result.data.items as any);
    } else {
      invoice = await InvoiceService.store(result.data as any, {
        request,
        userId: (auth as any).userId
      });
    }

    return NextResponse.json({
      data: invoice,
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    console.error("Error creating invoice:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}

/**
 * GET /api/invoices
 * Get all invoices with pagination and filters
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);

  const query = Object.fromEntries(searchParams.entries());
  const result = invoicesQuerySchema.safeParse(query);

  if (!result.success) {
    return NextResponse.json({
      error: result.error.format(),
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }

  const { page, perPage, search, status, provider, churchId } = result.data;

  const filters: Record<string, any> = {};
  if (search) filters.search = search;
  if (status) filters.status = status;
  if (provider) filters.provider = provider;
  if (churchId) filters.churchId = churchId;

  try {
    const invoices = await InvoiceService.index(page, perPage, filters);
    return NextResponse.json(invoices, { status: HTTP_STATUS.OK });
  } catch (e) {
    console.error("Error fetching invoices:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
