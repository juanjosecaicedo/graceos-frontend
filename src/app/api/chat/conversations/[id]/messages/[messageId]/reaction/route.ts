import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string; messageId: string }> };

export async function PUT(request: NextRequest, { params }: Context) {
  try {
    const { id, messageId } = await params;
    const { data } = await api.put(`/chat/conversations/${id}/messages/${messageId}/reaction`, await request.json());
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id, messageId } = await params;
    const { data } = await api.delete(`/chat/conversations/${id}/messages/${messageId}/reaction`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
