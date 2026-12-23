import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { data } = await api.post(`/news/${id}/share`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
