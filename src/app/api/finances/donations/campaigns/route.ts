import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { incomeQuerySchema, campaignSchema } from "@/lib/validations";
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

    const { page, perPage, search, memberId } = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search;
    if (memberId) filters.memberId = memberId;
    return NextResponse.json({ data: {} }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return handleApiError(e, "finances/donations/campaigns")
  }
}

export async function POST(request: NextRequest) {


  try {
    const body = await request.json();
    if (body.startDate && body.endDate) {
      body.startDate = parseDate(body.startDate)
      body.endDate = parseDate(body.endDate)
    }

    const result = campaignSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    return NextResponse.json({
      data: {}
    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    });
  } catch (e) {
    return handleApiError(e, "finances/donations/campaigns")
  }
}