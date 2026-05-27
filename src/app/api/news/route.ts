import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { newsQuerySchema } from "@/modules/news/validations";
import { HTTP_STATUS } from "@/lib/http-status";


export async function GET(request: NextRequest) {


  try {
    const { searchParams } = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = newsQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const { page, perPage, search, category } = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search
    if (category) filters.category = category


    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "news")
  }
}
