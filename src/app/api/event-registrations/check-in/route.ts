import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = body.code || body.registration_code;
    const targetUrl = code ? `/event-registrations/check-in/${code}` : `/event-registrations/check-in`;
    const { data } = await api.post(targetUrl, body);
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        error.response?.data,
        { status: error.response?.status ?? 500 }
      );
    }
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}
