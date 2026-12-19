import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { data } = await api.delete(`/daily-verses/${id}/video`, { data: body });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
