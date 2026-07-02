import { type NextRequest, NextResponse } from "next/server"
import { HTTP_STATUS } from "@/lib/http-status"
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const params: Record<string, string> = {};
    if (searchParams.get("page")) params.page = searchParams.get("page")!;
    if (searchParams.get("per_page")) params.per_page = searchParams.get("per_page")!;

    const { data } = await api.get("/notifications/others", { params });
    return NextResponse.json(data);

  } catch (error) {

    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }

    return NextResponse.json({
      message: "Internal server error",
      details: error
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}
