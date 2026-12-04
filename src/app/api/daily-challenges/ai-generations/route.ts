import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.post("/daily-challenges/ai-generations", body);
    return NextResponse.json(data, { status: 202 });
  } catch (error) {
    return handleProxyError(error);
  }
}
