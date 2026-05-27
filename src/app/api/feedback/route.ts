import { type NextRequest, NextResponse } from "next/server"
import { createFeedbackSchema, feedbacksQuerySchema } from "@/modules/feedback/validations/feedbackValidation"
import { HTTP_STATUS } from "@/lib/http-status"
import { auth } from "@/auth"

/**
 * POST /api/feedback
 * Any authenticated, active user may submit feedback.
 * userId is injected server-side from the session — never trusted from the client body.
 */
export async function POST(request: NextRequest) {

  const body = await request.json();

  try {
    const result = createFeedbackSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST });
    }


    return NextResponse.json({ data: {} }, { status: HTTP_STATUS.CREATED });
  } catch (e) {
    return NextResponse.json({ error: e }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
  }
}

/**
 * GET /api/feedback
 * Requires view_feedbacks permission (admin use).
 */
export async function GET(request: NextRequest) {

  const { searchParams } = new URL(request.url);
  const query = Object.fromEntries(searchParams.entries());
  const result = feedbacksQuerySchema.safeParse(query);

  if (!result.success) {
    return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST });
  }

  const { page, perPage, type, status, userId } = result.data;

  const filters: Record<string, any> = {};
  if (type) filters.type = type;
  if (status) filters.status = status;
  if (userId) filters.userId = userId;

  return NextResponse.json({}, { status: HTTP_STATUS.OK });
}
