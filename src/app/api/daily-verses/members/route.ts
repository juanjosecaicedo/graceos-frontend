import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { extractPaginatedParams, handleProxyError } from "@/lib/api/route-error";

export async function GET(request: NextRequest) {
  try {
    const { data } = await api.get("/daily-verses/members", {
      params: extractPaginatedParams(request.url),
    });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
