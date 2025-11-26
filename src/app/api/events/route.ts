import { NextRequest, NextResponse } from "next/server";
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
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "EVENTS");
  if (!auth.ok) return auth.response;
  try {
    const body = await request.json();
    const result = eventSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const formattedData = {
      ...result.data,
      start: new Date(`${result.data.start}:00Z`),
      end: new Date(`${result.data.end}:00Z`)
    };

    const event = await service.store(formattedData, { request, userId: (auth as any).userId })
    return NextResponse.json({
      data: event
    }, {
      status: HTTP_STATUS.CREATED
    });

  } catch (e) {
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}
