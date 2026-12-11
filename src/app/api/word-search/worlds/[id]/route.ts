import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.get(`/word-search/worlds/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function PUT(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { data } = await api.put(`/word-search/worlds/${id}`, body);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    await api.delete(`/word-search/worlds/${id}`);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleProxyError(error);
  }
}
