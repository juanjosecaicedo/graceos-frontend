import { NextRequest, NextResponse } from "next/server";
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { expenseQuerySchema, expenseSchema } from "@/modules/expenses/validations";
import { ExpenseService as service } from "@/modules/expenses/services/expenseService";
import { parseDate } from "@/lib/utils";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "EXPENSES");
  if (!auth.ok) return auth.response;
  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = expenseQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const { page, perPage, search, memberId, categoryId, uninvoiced } = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search;
    if (memberId) filters.memberId = memberId;
    if (categoryId) filters.categoryId = categoryId;
    const { filters: scopedFilters } = await service.withChurchScope(request, filters)

    if (result.data.churchId) {
      scopedFilters.churchIds = [Number(result.data.churchId)]
    }

    // Filter out already invoiced expenses
    if (uninvoiced === 'true') {
      const { InvoiceItemsRepository } = await import("@/modules/invoices/repositories/invoiceItemsRepository");
      const invoicedIds = await InvoiceItemsRepository.getInvoicedSourceIds('expense');
      if (invoicedIds.length > 0) {
        scopedFilters.excludeIds = invoicedIds;
      }
    }

    const data = await service.index(page, perPage, scopedFilters)

    return NextResponse.json(data, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al obtener los gastos",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "EXPENSES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    if (body.date) {
      body.date = parseDate(body.date)
    }

    const result = expenseSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const formData = {
      ...result.data,
      amount: String(result.data.amount)
    }

    const data = await service.store(formData);
    return NextResponse.json({
      data
    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al crear el gasto",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}