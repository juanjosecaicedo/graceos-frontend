import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ badge: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    const { badge } = await params;
    const body = await request.json();
    const { data } = await api.patch(`/daily-challenges/badges/${badge}`, body);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
