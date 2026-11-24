import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Params = { params: Promise<{ id: string; commentId: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id, commentId } = await params;
    const body = await request.json();
    const { data } = await api.patch(`/daily-verses/${id}/comments/${commentId}`, body);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id, commentId } = await params;
    const { data } = await api.delete(`/daily-verses/${id}/comments/${commentId}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
