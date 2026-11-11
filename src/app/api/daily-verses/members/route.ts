import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const { data } = await api.get("/daily-verses/members", {
      params: Object.fromEntries(searchParams),
    });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

