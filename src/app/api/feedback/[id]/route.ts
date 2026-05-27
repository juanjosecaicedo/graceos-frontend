import { type NextRequest, NextResponse } from "next/server"
import { updateFeedbackSchema } from "@/modules/feedback/validations/feedbackValidation"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * GET /api/feedback/[id]
 * Get a single feedback by ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {

  const id = Number.parseInt(params.id);
  return NextResponse.json({ data: {} });
}

/**
 * PUT /api/feedback/[id]
 * Update a feedback
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  const { id } = await params;
  const body = await request.json();

  try {
    const result = updateFeedbackSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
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
 * DELETE /api/feedback/[id]
 * Delete a feedback
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {

  const id = Number.parseInt(params.id);

  try {
    return NextResponse.json({});
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}
