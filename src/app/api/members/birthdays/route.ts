import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string> = {};

    const per_page = searchParams.get("per_page");
    const church_id = searchParams.get("churchId") || searchParams.get("church_id");

    if (per_page) params.per_page = per_page;
    if (church_id) params.church_id = church_id;

    const { data } = await api.get("/members/birthdays", { params });
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
