import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string; questionId: string }> };

export async function PUT(request: NextRequest, { params }: Context) {
  try {
    const { id, questionId } = await params;
    const body = await request.json();
    const { data } = await api.put(`/daily-challenges/group-competitions/${id}/questions/${questionId}`, body);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id, questionId } = await params;
    const { data } = await api.delete(`/daily-challenges/group-competitions/${id}/questions/${questionId}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
