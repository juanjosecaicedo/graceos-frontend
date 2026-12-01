import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const query = Object.fromEntries(new URL(request.url).searchParams);
    const { data } = await api.get(`/daily-challenges/${id}/stats`, { params: query });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
