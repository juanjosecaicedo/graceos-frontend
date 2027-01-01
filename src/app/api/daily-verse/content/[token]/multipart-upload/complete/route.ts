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
    const { data } = await api.post(
      `/daily-verse/content/${token}/multipart-upload/complete`,
      body,
    );
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

