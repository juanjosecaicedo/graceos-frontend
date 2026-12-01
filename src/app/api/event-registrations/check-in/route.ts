import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = body.code || body.registration_code;
    const id = body.id || body.event_registration_id;

    if (!code && !id) {
      return NextResponse.json(
        { message: "Registration code or id is required" },
        { status: 422 }
      );
    }

    const targetUrl = code
      ? `/event-registrations/check-in/${encodeURIComponent(String(code))}`
      : `/event-registrations/${encodeURIComponent(String(id))}/check-in`;

    const { data } = await api.post(targetUrl, body);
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
