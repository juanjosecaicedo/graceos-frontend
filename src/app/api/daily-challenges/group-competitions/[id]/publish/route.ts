import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.post(`/daily-challenges/group-competitions/${id}/publish`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
