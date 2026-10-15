import { type NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const params: Record<string, string | number | string[]> = {};
  if (searchParams.get("page")) params.page = searchParams.get("page")!;
  if (searchParams.get("per_page")) params.per_page = searchParams.get("per_page")!;
  if (searchParams.has("is_active")) params.is_active = searchParams.get("is_active")!;
  if (searchParams.has("search")) params.search = searchParams.get("search")!;

  const roles = searchParams.getAll("roles[]").concat(searchParams.getAll("roles"));
  if (roles.length) params["roles"] = roles;

  const fields = searchParams.getAll("fields[users]");
  if (fields.length) params["fields[users]"] = fields;

  try {
    const { data } = await api.get("/users", { params });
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
  const body = await request.json();

  try {
    const { data } = await api.post("/users", body);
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
