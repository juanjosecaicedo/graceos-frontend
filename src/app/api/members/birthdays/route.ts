import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, any> = {};

    const per_page = searchParams.get("per_page") || searchParams.get("perPage");
    const church_id = searchParams.get("churchId") || searchParams.get("church_id");
    const dates = searchParams.getAll("dates");

    if (per_page) params.per_page = per_page;
    if (church_id) params.church_id = church_id;
    if (dates.length > 0) params.dates = dates;

    const { data } = await api.get("/members/birthdays", { params });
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
