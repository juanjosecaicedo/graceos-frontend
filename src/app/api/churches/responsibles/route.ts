import api from "@/lib/api";
import axios from "axios";
import { NextRequest, NextResponse } from "next/server";


export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string> = {};

    const page = searchParams.get("page");
    const per_page = searchParams.get("perPage") || searchParams.get("per_page");
    const church_id = searchParams.get("church_id");
    const search = searchParams.get("search");
    const type = searchParams.get("type");
    const status = searchParams.get("status");

    if (page) params.page = page;
    if (per_page) params.per_page = per_page;
    if (church_id) params.church_id = church_id;
    if (search) params.search = search;
    if (type) params.type = type;
    if (status) params.status = status;

    const { data } = await api.get("/churches/responsibles", { params });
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