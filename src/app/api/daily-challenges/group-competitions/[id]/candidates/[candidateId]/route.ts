import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string; candidateId: string }> };

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id, candidateId } = await params;
    const { data } = await api.delete(`/daily-challenges/group-competitions/${id}/candidates/${candidateId}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
