import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function GET() {
  try {
    const { data } = await api.get("/daily-verses/settings");
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.put("/daily-verses/settings", body);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

