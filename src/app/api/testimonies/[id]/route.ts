import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await api.delete(`/testimonies/${id}`);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleProxyError(error);
  }
}
