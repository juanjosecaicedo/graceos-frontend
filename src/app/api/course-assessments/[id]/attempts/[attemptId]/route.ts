import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string; attemptId: string }> };

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id, attemptId } = await params;
    const { data } = await api.delete(`/course-assessments/${id}/attempts/${attemptId}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
