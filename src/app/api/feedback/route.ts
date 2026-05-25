import { type NextRequest, NextResponse } from "next/server"
import { createFeedbackSchema, feedbacksQuerySchema } from "@/modules/feedback/validations/feedbackValidation"
import { FeedbackService as service } from "@/modules/feedback/services/feedbackService"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"
import { auth } from "@/auth"

/**
 * POST /api/feedback
 * Any authenticated, active user may submit feedback.
 * userId is injected server-side from the session — never trusted from the client body.
 */
export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Autenticación requerida" }, { status: HTTP_STATUS.UNAUTHORIZED });
  }

  if (session.user.status !== "activo") {
    return NextResponse.json({ error: "La cuenta no está activa" }, { status: HTTP_STATUS.FORBIDDEN });
  }

  const body = await request.json();

  try {
    const result = createFeedbackSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST });
    }

    const userId = session.user.user_id;
    const feedback = await service.store(
      { ...result.data, userId },
      { request, userId }
    );

    return NextResponse.json({ data: feedback }, { status: HTTP_STATUS.CREATED });
  } catch (e) {
    return NextResponse.json({ error: e }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
  }
}

/**
 * GET /api/feedback
 * Requires view_feedbacks permission (admin use).
 */
export async function GET(request: NextRequest) {
  const auth_result = await requireApiAccess(request, "FEEDBACKS");
  if (!auth_result.ok) return auth_result.response;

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

  const feedbacks = await service.index(page, perPage, filters);
  return NextResponse.json(feedbacks, { status: HTTP_STATUS.OK });
}
