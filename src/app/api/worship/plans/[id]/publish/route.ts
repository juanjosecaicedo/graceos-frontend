import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { data } = await api.post(`/worship/plans/${id}/publish`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
