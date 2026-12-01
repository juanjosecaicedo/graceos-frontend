import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { data } = await api.post(`/event-registrations/${id}/payment`, body);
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
