import { type NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const payload = {
    user_id: body.user_id ?? body.id,
    church_ids: body.church_ids ?? body.churchIds ?? [],
  };

  try {
    const { data } = await api.post("/user-churches/bulk", payload);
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
