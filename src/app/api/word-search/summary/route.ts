import { NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function GET() {
  try {
    const { data } = await api.get("/word-search/summary");
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
