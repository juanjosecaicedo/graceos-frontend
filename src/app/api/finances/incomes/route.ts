import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { incomeQuerySchema, incomeSchema } from "@/modules/incomes/validations";
import { parseDate } from "@/lib/utils";

export async function GET(request: NextRequest) {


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




    return NextResponse.json({}, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return handleApiError(e, "finances/incomes")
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

    return NextResponse.json({}, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    });
  } catch (e) {
    return handleApiError(e, "finances/incomes")
  }
}