import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { errorResponse } from "@/app/api/kids-checkin/_lib/error-response";

export async function GET(request: NextRequest) {
  try {
    const query = Object.fromEntries(new URL(request.url).searchParams);
    const { data } = await api.get("/kids-checkin/services", { params: query });
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
