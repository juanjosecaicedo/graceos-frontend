import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { expenseQuerySchema, expenseSchema } from "@/modules/expenses/validations";

import { parseDate } from "@/lib/utils";


export async function GET(request: NextRequest) {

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

    const { page, perPage, uninvoiced, ...filters } = result.data

    // Filter out already invoiced expenses
    if (uninvoiced === 'true') {

    }

    return NextResponse.json({}, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return handleApiError(e, "finances/expenses")
  }
}

export async function POST(request: NextRequest) {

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

    return NextResponse.json({

    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    });
  } catch (e) {
    return handleApiError(e, "finances/expenses")
  }
}