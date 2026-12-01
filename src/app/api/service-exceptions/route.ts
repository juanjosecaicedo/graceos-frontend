import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string> = {};

    const page = searchParams.get("page");
    const per_page = searchParams.get("perPage") || searchParams.get("per_page");
    const service_id = searchParams.get("serviceId") || searchParams.get("service_id");
    const church_id = searchParams.get("churchId") || searchParams.get("church_id");
    const from_date = searchParams.get("fromDate") || searchParams.get("from_date");
    const to_date = searchParams.get("toDate") || searchParams.get("to_date");
    const type = searchParams.get("type");

    if (page) params.page = page;
    if (per_page) params.per_page = per_page;
    if (service_id) params.service_id = service_id;
    if (church_id) params.church_id = church_id;
    if (from_date) params.from_date = from_date;
    if (to_date) params.to_date = to_date;
    if (type) params.type = type;

    const { data } = await api.get("/service-exceptions", { params });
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
    const { data } = await api.post("/service-exceptions", body);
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
