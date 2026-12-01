import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { data } = await api.get(`/churches/${id}/metas`);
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

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { data } = await api.post(`/churches/${id}/metas`, body);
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
