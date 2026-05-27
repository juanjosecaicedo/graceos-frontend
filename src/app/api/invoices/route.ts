import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import {
  createInvoiceSchema,
  invoicesQuerySchema,
  generateFromExpenseSchema,
  sendInvoiceSchema
} from "@/modules/invoices/validations/invoiceValidation"
import { HTTP_STATUS } from "@/lib/http-status"

import { format } from "date-fns"
import { BillingProvider } from "@/modules/invoices/types"

/**
 * POST /api/invoices
 * Create a new invoice or generate from expense
 */
export async function POST(request: NextRequest) {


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




      return NextResponse.json({
        data: {},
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


    return NextResponse.json({
      data: {},
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return handleApiError(e, "invoices")
  }
}

/**
 * GET /api/invoices
 * Get all invoices with pagination and filters
 */
export async function GET(request: NextRequest) {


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

  const { page, perPage, search, status, provider, invoiceType, churchId } = result.data;

  const filters: Record<string, any> = {};
  if (search) filters.search = search;
  if (status) filters.status = status;
  if (provider) filters.provider = provider;
  if (invoiceType) filters.invoiceType = invoiceType;
  if (churchId) filters.churchId = churchId;

  try {

    return NextResponse.json({}, { status: HTTP_STATUS.OK });
  } catch (e) {
    return handleApiError(e, "invoices")
  }
}
