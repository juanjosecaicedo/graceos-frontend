import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function GET(request: NextRequest) {
  try {
    const query = Object.fromEntries(request.nextUrl.searchParams);
    const { data } = await api.get("/daily-challenges/friend-challenges", { params: query });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
