import { type NextRequest, NextResponse } from "next/server"
import { FeedbackService as service } from "@/modules/feedback/services/feedbackService"
import { updateFeedbackSchema } from "@/modules/feedback/validations/feedbackValidation"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/feedback/[id]
 * Get a single feedback by ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "FEEDBACKS");
  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id);
  const feedback = await service.show(id);
  return NextResponse.json(feedback);
}

/**
 * PUT /api/feedback/[id]
 * Update a feedback
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FEEDBACKS");
  if (!auth.ok) return auth.response;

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

    const feedback = await service.update(Number.parseInt(id), result.data, { request, userId: (auth as any).userId });

    return NextResponse.json(feedback[0], {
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
  const auth = await requireApiAccess(request, "FEEDBACKS");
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
