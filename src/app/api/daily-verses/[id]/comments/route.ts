import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const { data } = await api.get(`/daily-verses/${id}/comments`, { params: searchParams });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
