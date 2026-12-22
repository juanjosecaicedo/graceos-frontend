import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { errorResponse } from "@/app/api/kids-checkin/_lib/error-response";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const response = await api.post(`/kid-pickup-requests/${id}/decide`, body);
    return NextResponse.json(response.data, { status: response.status });
  } catch (error) {
    return errorResponse(error);
  }
}
