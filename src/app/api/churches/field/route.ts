import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const params: Record<string, string | number> = {
      page: searchParams.get("page") ?? 1,
      per_page: searchParams.get("per_page") ?? 15,
      status: "active",
      "fields[churches]": "id,name,address,district_id,email,color",
    };

    const search = searchParams.get("search");
    if (search) params.search = search;

    const districtId = searchParams.get("district_id");
    if (districtId) params.district_id = districtId;

    const type = searchParams.get("type");
    if (type) params.type = type;

    const { data } = await api.get("/churches", { params });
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
