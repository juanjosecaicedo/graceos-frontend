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
    const country = searchParams.get("country");
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    const district_id = searchParams.get("districtId") || searchParams.get("district_id");
    const parent_id = searchParams.get("parentId") || searchParams.get("parent_id");

    if (page) params.page = page;
    if (per_page) params.per_page = per_page;
    if (search) params.search = search;
    if (country) params.country = country;
    if (status) params.status = status;
    if (type) params.type = type;
    if (district_id) params.district_id = district_id;
    if (parent_id) params.parent_id = parent_id;

    const { data } = await api.get("/churches", { params });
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
    const { data } = await api.post("/churches", body);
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
