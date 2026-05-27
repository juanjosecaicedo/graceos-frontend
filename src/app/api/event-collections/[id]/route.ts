import { type NextRequest, NextResponse } from "next/server"
import { updateEventCollectionSchema } from "@/modules/event-collections/validations/eventCollectionValidation"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * GET /api/event-collections/[id]
 * Get a single eventCollection by ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {

  const id = Number.parseInt(params.id);
  return NextResponse.json({ data: {} });
}

/**
 * PATCH /api/event-collections/[id]
 * Update a eventCollection
 */
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {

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


    return NextResponse.json({ data: {} }, {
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

  const id = Number.parseInt(params.id);

  try {
    return NextResponse.json({

    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}
