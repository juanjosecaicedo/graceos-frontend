import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import api from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

const fail = (error: unknown) =>
  axios.isAxiosError(error)
    ? NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    : NextResponse.json({ message: "Error interno" }, { status: 500 });

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { data } = await api.get(`/ai/assistant/conversations/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { data } = await api.delete(`/ai/assistant/conversations/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return fail(error);
  }
}
