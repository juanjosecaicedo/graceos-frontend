import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { data } = await api.post(`/worship/songs/${id}/copy`, body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return handleProxyError(error);
  }
}
