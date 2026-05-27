import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { inventoryQuerySchema, inventorySchema } from "@/lib/validations";
import { HTTP_STATUS } from "@/lib/http-status";

export async function GET(request: NextRequest) {


  try {
    const { searchParams } = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = inventoryQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const { page, perPage, search, name, condition, location, category, churchId } = result.data
    let filters: Record<string, any> = {};
    if (search) filters.search = search
    if (name) filters.name = name
    if (condition) filters.condition = condition
    if (location) filters.location = location
    if (category) filters.category = category

    return NextResponse.json({}, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "inventory")
  }
}
