import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string; memberId: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  try {
    const { id, memberId } = await params;
    const { data } = await api.get(`/chat/conversations/${id}/members/${memberId}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
