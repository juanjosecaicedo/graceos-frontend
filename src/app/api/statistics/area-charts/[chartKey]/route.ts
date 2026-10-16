import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ chartKey: string }> }
) {
  try {
    const { chartKey } = await params;
    const searchParams = new URL(request.url).searchParams;
    const { data } = await api.get(`/statistics/area-charts/${chartKey}?${searchParams.toString()}`);
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
