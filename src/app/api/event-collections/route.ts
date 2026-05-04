import { type NextRequest, NextResponse } from "next/server"
import { createEventCollectionSchema, eventCollectionsQuerySchema } from "@/modules/event-collections/validations/eventCollectionValidation"
import { EventCollectionService as service } from "@/modules/event-collections/services/eventCollectionService"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * POST /api/event-collections
 * Create a new eventCollection
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "EVENT_COLLECTIONS");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  try {
    const result = createEventCollectionSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const eventCollectionData = {
      ...result.data,
      totalAmount: result.data.totalAmount.toString(),
    };

    const eventCollection = await service.store(eventCollectionData as any, { request, userId: (auth as any).userId });

    return NextResponse.json({
      data: eventCollection,
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}

/**
 * GET /api/event-collections
 * Get all eventCollections with pagination and filters
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "EVENT_COLLECTIONS");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);

  const query = Object.fromEntries(searchParams.entries());
  const result = eventCollectionsQuerySchema.safeParse(query);

  if (!result.success) {
    return NextResponse.json({
      error: result.error.format(),
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }

  const { page, perPage, search, eventId } = result.data;

  const filters: Record<string, any> = {};
  if (search) filters.search = search;
  if (eventId) filters.eventId = eventId;

  const eventCollections = await service.index(page, perPage, filters);
  return NextResponse.json(eventCollections, { status: HTTP_STATUS.OK });
}
