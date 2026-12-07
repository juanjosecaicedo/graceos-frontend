import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const { data } = await api.get("/daily-challenges/group-competitions", { params });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.post("/daily-challenges/group-competitions", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return handleProxyError(error);
  }
}
