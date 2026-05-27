import { type NextRequest, NextResponse } from "next/server"
import { createEventCollectionSchema, eventCollectionsQuerySchema } from "@/modules/event-collections/validations/eventCollectionValidation"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * POST /api/event-collections
 * Create a new eventCollection
 */
export async function POST(request: NextRequest) {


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

    return NextResponse.json({
      data: {},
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

  return NextResponse.json({}, { status: HTTP_STATUS.OK });
}
