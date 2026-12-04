import { NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function POST() {
  try {
    const { data } = await api.post("/ai/settings/test", {}, { timeout: 60_000 });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
