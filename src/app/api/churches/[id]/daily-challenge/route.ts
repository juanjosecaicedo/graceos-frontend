import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { data } = await api.patch(`/churches/${id}/daily-challenge`, body);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

