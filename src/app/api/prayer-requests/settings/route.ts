import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

function errorResponse(error: unknown) {
  if (axios.isAxiosError(error)) {
    return NextResponse.json(error.response?.data, {
      status: error.response?.status ?? 500,
    });
  }
  return NextResponse.json({ message: "Error interno" }, { status: 500 });
}

export async function GET(request: NextRequest) {
  try {
    const query = Object.fromEntries(new URL(request.url).searchParams);
    const { data } = await api.get("/prayer-requests/settings", { params: query });
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.put("/prayer-requests/settings", body);
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
