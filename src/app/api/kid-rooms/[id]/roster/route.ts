import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { errorResponse } from "@/app/api/kids-checkin/_lib/error-response";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data } = await api.get(`/kid-rooms/${id}/roster`);
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
