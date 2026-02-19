import { NextRequest, NextResponse } from "next/server";
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { incomeQuerySchema, incomeSchema } from "@/modules/incomes/validations";
import { IncomeService as service } from "@/modules/incomes/services/incomeService";
import { parseDate } from "@/lib/utils";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "INCOMES");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = incomeQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const { page, perPage, search, memberId, uninvoiced } = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search;
    if (memberId) filters.memberId = memberId;
    let { filters: scopedFilters } = await service.withChurchScope(request, filters)

    if (result.data.churchId) {
      scopedFilters.churchIds = [Number(result.data.churchId)]
    }

    // Filter out already invoiced incomes
    if (uninvoiced === 'true') {
      const { InvoiceItemsRepository } = await import("@/modules/invoices/repositories/invoiceItemsRepository");
      const invoicedIds = await InvoiceItemsRepository.getInvoicedSourceIds('income');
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
      error: "Error al obtener los ingresos",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (body.date) {
      body.date = parseDate(body.date)
    }

    const result = incomeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const parsedData = {
      ...result.data,
      amount: result.data.amount.toString()
    }

    const data = await service.store(parsedData);
    return NextResponse.json({
      data
    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al crear el ingreso",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}