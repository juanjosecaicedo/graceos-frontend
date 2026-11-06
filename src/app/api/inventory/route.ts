import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string | string[]> = {};

    const page = searchParams.get("page");
    const per_page = searchParams.get("perPage") || searchParams.get("per_page");
    const search = searchParams.get("search");
    const condition = searchParams.get("condition");
    const church_id = searchParams.get("churchId") || searchParams.get("church_id");
    const responsibleValues = [
      ...searchParams.getAll("responsible"),
      ...searchParams.getAll("responsible[]"),
    ].filter((val) => val && val !== "all");
    const responsible_id = searchParams.get("responsibleId") || searchParams.get("responsible_id");
    const sort_by = searchParams.get("sortBy") || searchParams.get("sort_by");
    const sort_order = searchParams.get("sortOrder") || searchParams.get("sort_order");

    if (page) params.page = page;
    if (per_page) params.per_page = per_page;
    if (search) params.search = search;
    if (condition && condition !== "all") params.condition = condition;
    if (church_id && church_id !== "all") params.church_id = church_id;
    if (responsibleValues.length === 1) {
      params.responsible = responsibleValues[0];
    } else if (responsibleValues.length > 1) {
      params["responsible[]"] = responsibleValues;
    }
    if (responsible_id && responsible_id !== "all") params.responsible_id = responsible_id;
    if (sort_by) params.sort_by = sort_by;
    if (sort_order) params.sort_order = sort_order;

    const { data } = await api.get("/inventories", { params });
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
    const { data } = await api.post("/inventories", body);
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
