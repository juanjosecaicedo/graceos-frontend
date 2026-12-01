import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { data } = await api.get(`/worship/plans/${id}/availability`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
