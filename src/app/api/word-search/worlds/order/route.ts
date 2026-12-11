import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    await api.patch("/word-search/worlds/order", body);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleProxyError(error);
  }
}
