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
    const { data, status } = await api.post(
      `/daily-verse/content/${token}/multipart-upload`,
      body,
    );
    return NextResponse.json(data, { status });
  } catch (error) {
    return handleProxyError(error);
  }
}

