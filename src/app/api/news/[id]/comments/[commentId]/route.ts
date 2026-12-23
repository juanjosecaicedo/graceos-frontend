import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string; commentId: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    const { id, commentId } = await params;
    const { data } = await api.patch(`/news/${id}/comments/${commentId}`, await request.json());
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id, commentId } = await params;
    const { data } = await api.delete(`/news/${id}/comments/${commentId}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
