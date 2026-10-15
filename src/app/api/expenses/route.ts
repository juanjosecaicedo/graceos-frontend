import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string> = {};

    if (searchParams.get("page")) params.page = searchParams.get("page")!;
    if (searchParams.get("perPage")) params.per_page = searchParams.get("perPage")!;
    if (searchParams.get("per_page")) params.per_page = searchParams.get("per_page")!;
    if (searchParams.get("search")) params.search = searchParams.get("search")!;
    if (searchParams.get("church_id")) params.church_id = searchParams.get("church_id")!;
    if (searchParams.get("category_id")) params.category_id = searchParams.get("category_id")!;
    if (searchParams.get("uninvoiced")) params.uninvoiced = searchParams.get("uninvoiced")!;

    const { data } = await api.get("/expenses", { params });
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
    const { data } = await api.post("/expenses", body);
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
