import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { extractPaginatedParams, handleProxyError } from "@/lib/api/route-error";

export async function GET(request: NextRequest) {
  try {
    const { data } = await api.get("/daily-verses/fallback-verses", {
      params: extractPaginatedParams(request.url),
    });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.post("/daily-verses/fallback-verses", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return handleProxyError(error);
  }
}
