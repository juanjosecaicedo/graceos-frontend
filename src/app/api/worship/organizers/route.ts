import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const { data } = await api.get("/worship/organizers", { params });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data, status } = await api.post("/worship/organizers", body);
    return NextResponse.json(data, { status });
  } catch (error) {
    return handleProxyError(error);
  }
}
