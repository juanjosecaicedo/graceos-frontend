import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string | number | string[]> = { per_page: 1 };

    const church_id = searchParams.get("churchId") || searchParams.get("church_id");
    if (church_id) params.church_id = church_id;

    const { data } = await api.get("/members", { params });
    const { total_members, active_members, inactive_members, total_employees, new_believers } = data.meta;

    return NextResponse.json({
      data: { total_members, active_members, inactive_members, total_employees, new_believers },
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
