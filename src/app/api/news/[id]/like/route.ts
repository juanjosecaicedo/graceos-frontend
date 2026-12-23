import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string }> };

export async function PUT(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.put(`/news/${id}/like`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.delete(`/news/${id}/like`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
