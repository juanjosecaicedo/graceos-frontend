import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const { data } = await api.delete(`/chat/stickers/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
