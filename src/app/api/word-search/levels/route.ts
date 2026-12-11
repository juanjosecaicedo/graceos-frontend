import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.post("/word-search/levels", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return handleProxyError(error);
  }
}
