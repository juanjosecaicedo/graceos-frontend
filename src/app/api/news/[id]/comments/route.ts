import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { extractPaginatedParams, handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.get(`/news/${id}/comments`, { params: extractPaginatedParams(request.url) });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.post(`/news/${id}/comments`, await request.json());
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return handleProxyError(error);
  }
}
