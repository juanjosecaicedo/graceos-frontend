import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const documentNumber = request.nextUrl.searchParams.get("document_number")?.trim();
    if (!documentNumber) {
      return NextResponse.json(
        { message: "document_number is required" },
        { status: 422 },
      );
    }

    const { data } = await api.get("/public/member/lookup", {
      params: { document_number: documentNumber },
      headers: {
        "X-Public-Api-Key": process.env.NEXT_PUBLIC_API_KEY,
      },
    });
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
