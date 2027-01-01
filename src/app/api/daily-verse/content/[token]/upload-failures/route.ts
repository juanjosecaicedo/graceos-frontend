import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await params;
    const body = await request.json();
    await api.post(
      `/daily-verse/content/${token}/upload-failures`,
      body,
    );
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleProxyError(error);
  }
}

