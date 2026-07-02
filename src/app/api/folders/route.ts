import { type NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const params: Record<string, string> = {};
  if (searchParams.get("parent_id")) params.parent_id = searchParams.get("parent_id")!;
  if (searchParams.get("page")) params.page = searchParams.get("page")!;
  if (searchParams.get("per_page")) params.per_page = searchParams.get("per_page")!;
  if (searchParams.get("search")) params.search = searchParams.get("search")!;

  try {
    const { data } = await api.get("/folders", { params });
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  try {
    const { data } = await api.post("/folders", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
