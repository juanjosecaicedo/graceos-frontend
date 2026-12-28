import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.post(`/chat/conversations/${id}/polls`, await request.json());
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return handleProxyError(error);
  }
}
