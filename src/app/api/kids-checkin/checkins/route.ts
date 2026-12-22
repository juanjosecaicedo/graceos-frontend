import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { errorResponse } from "@/app/api/kids-checkin/_lib/error-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await api.post("/kids-checkin/checkins", body);
    return NextResponse.json(response.data, { status: response.status });
  } catch (error) {
    return errorResponse(error);
  }
}
