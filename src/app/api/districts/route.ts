import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";
import { districtsQuerySchema, districtsSchema } from "@/lib/zod-validations/districts";

export async function GET(request: NextRequest) {


  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = districtsQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const { page, perPage, search } = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search;

    return NextResponse.json({ data: {} }, {
      status: HTTP_STATUS.OK,
    });

  } catch (e) {
    return handleApiError(e, "districts")
  }
}

export async function POST(request: NextRequest) {


  try {
    const body = await request.json();
    const result = districtsSchema.safeParse(body);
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
      status: HTTP_STATUS.CREATED,
    });
  } catch (e) {
    return handleApiError(e, "districts")
  }
}