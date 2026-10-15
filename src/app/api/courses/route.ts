import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string> = {};

    const page = searchParams.get("page");
    const per_page = searchParams.get("perPage") || searchParams.get("per_page");
    const search = searchParams.get("search");
    const church_id = searchParams.get("churchId") || searchParams.get("church_id");
    const level = searchParams.get("level");
    const status = searchParams.get("status");

    if (page) params.page = page;
    if (per_page) params.per_page = per_page;
    if (search) params.search = search;
    if (church_id) params.church_id = church_id;
    if (level) params.level = level;
    if (status) params.status = status;

    const { data } = await api.get("/courses", { params });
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.post("/courses", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
