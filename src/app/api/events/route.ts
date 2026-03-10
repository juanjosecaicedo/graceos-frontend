import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { EventService as service } from "@/modules/events/services/eventService"
import { eventQuerySchema, eventSchema } from "@/modules/events/validations";
import { HTTP_STATUS } from "@/lib/http-status";
import { parseDate } from "@/lib/utils";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = eventQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const { page, perPage, search, title, churchId } = result.data
    const date = result.data.date ? result.data.date : undefined;

    let filters: Record<string, any> = {};
    if (search) filters.search = search
    if (title) filters.title = title
    if (date) filters.date = parseDate(date)

    if (churchId) {
      filters.churchIds = [churchId]
    } else {
      const { filters: scopedFilters } = await service.withChurchScope(request, filters)
      filters = scopedFilters;
    }

    const data = await service.index(page, perPage, filters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return handleApiError(e, "events")
  }
}
