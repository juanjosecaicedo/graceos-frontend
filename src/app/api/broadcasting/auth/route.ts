import { type NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let bodyData: Record<string, unknown> = {};

    if (contentType.includes("application/json")) {
      bodyData = await request.json();
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await request.formData();
      formData.forEach((value, key) => {
        bodyData[key] = String(value);
      });
    } else {
      const text = await request.text();
      if (text) {
        const searchParams = new URLSearchParams(text);
        searchParams.forEach((value, key) => {
          bodyData[key] = value;
        });
      }
    }

    try {
      const { data } = await api.post("/broadcasting/auth", bodyData);
      return NextResponse.json(data);
    } catch (firstErr) {
      if (axios.isAxiosError(firstErr) && firstErr.response?.status === 404) {
        const baseUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1";
        const rootUrl = baseUrl.replace(/\/api(\/v\d+)?\/?$/, "");
        const fallbackRes = await api.post(`${rootUrl}/broadcasting/auth`, bodyData);
        return NextResponse.json(fallbackRes.data);
      }
      throw firstErr;
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }

    return NextResponse.json(
      { message: "Internal server error in broadcasting auth", details: error },
      { status: 500 }
    );
  }
}
