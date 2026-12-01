import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

const ALLOWED_ACTIONS = new Set([
  "notify",
  "resend-link",
  "reassign",
  "cancel",
  "approve",
  "request-changes",
  "publish",
]);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; action: string }> },
) {
  try {
    const { id, action } = await params;
    if (!ALLOWED_ACTIONS.has(action)) {
      return NextResponse.json({ message: "Action not found" }, { status: 404 });
    }
    const body = await request.json().catch(() => ({}));
    const { data, status } = await api.post(
      `/daily-verses/assignments/${id}/${action}`,
      body,
    );
    return NextResponse.json(data, { status });
  } catch (error) {
    return handleProxyError(error);
  }
}

