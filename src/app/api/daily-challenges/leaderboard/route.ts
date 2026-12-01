import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const { data } = await api.get("/daily-challenges/leaderboard", { params });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
