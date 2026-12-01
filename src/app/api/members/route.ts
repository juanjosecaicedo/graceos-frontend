import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string | number | string[]> = {};

    const page = searchParams.get("page");
    const per_page = searchParams.get("perPage") || searchParams.get("per_page");
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const spiritual_level = searchParams.get("spiritual_level");
    const church_id = searchParams.get("churchId") || searchParams.get("church_id");
    const is_visitor = searchParams.get("is_visitor");
    const is_pastor = searchParams.get("is_pastor");
    const sort_by = searchParams.get("sortBy") || searchParams.get("sort_by");
    const sort_order = searchParams.get("sortOrder") || searchParams.get("sort_order");

    if (page) params.page = page;
    if (per_page) params.per_page = per_page;
    if (search) params.search = search;
    if (status && status !== "all") params.status = status;
    if (spiritual_level && spiritual_level !== "all") params.spiritual_level = spiritual_level;
    if (church_id) params.church_id = church_id;
    if (sort_by) params.sort_by = sort_by;
    if (sort_order) params.sort_order = sort_order;

    if (is_visitor !== null) {
      params.is_visitor = is_visitor === "true" || is_visitor === "1" ? 1 : 0;
    }
    if (is_pastor !== null) {
      params.is_pastor = is_pastor === "true" || is_pastor === "1" ? 1 : 0;
    }

    const { data } = await api.get("/members", { params });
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.post("/members", body);
    const responsePayload = data?.member && !data?.data ? { ...data, data: data.member } : data;
    return NextResponse.json(responsePayload, { status: 201 });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
