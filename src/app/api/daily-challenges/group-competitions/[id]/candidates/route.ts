import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const query = Object.fromEntries(request.nextUrl.searchParams);
    const { data } = await api.get(`/daily-challenges/group-competitions/${id}/candidates`, { params: query });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
