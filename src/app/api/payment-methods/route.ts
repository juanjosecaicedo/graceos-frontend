import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { paymentMethodSchema } from "@/lib/validations";

import { baseQuerySchema } from "@/lib/zod-validations/base";

export async function GET(request: NextRequest) {


  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = baseQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const { page, perPage, search } = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search;

    return NextResponse.json({}, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return handleApiError(e, "payment-methods")
  }
}

export async function POST(request: NextRequest) {

  try {
    const body = await request.json();
    if (body.date) {
      body.date = new Date(body.date)
    }

    const result = paymentMethodSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }


    return NextResponse.json({}, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    });
  } catch (e) {
    return handleApiError(e, "payment-methods")
  }
}