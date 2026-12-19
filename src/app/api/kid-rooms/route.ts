import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { errorResponse } from "@/app/api/kids-checkin/_lib/error-response";

export async function GET(request: NextRequest) {
  try {
    const query = Object.fromEntries(new URL(request.url).searchParams);
    const { data } = await api.get("/kid-rooms", { params: query });
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.post("/kid-rooms", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
