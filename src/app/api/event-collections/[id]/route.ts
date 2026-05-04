import { type NextRequest, NextResponse } from "next/server"
import { EventCollectionService as service } from "@/modules/event-collections/services/eventCollectionService"
import { updateEventCollectionSchema } from "@/modules/event-collections/validations/eventCollectionValidation"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/event-collections/[id]
 * Get a single eventCollection by ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "EVENT_COLLECTIONS");
  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id);
  const eventCollection = await service.show(id);
  return NextResponse.json(eventCollection);
}

/**
 * PATCH /api/event-collections/[id]
 * Update a eventCollection
 */
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "EVENT_COLLECTIONS");
  if (!auth.ok) return auth.response;

  const { id } = params;
  const body = await request.json();

  try {
    const result = updateEventCollectionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const updateData = { ...result.data };
    if (updateData.totalAmount !== undefined) {
      updateData.totalAmount = updateData.totalAmount.toString() as any;
    }

    const eventCollection = await service.update(Number.parseInt(id), updateData as any, { request, userId: (auth as any).userId });

    return NextResponse.json(eventCollection[0], {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}

/**
 * DELETE /api/event-collections/[id]
 * Delete a eventCollection
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "EVENT_COLLECTIONS");
  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id);

  try {
    const result = await service.destroy(id, { request, userId: (auth as any).userId });
    return NextResponse.json({
      result
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}
