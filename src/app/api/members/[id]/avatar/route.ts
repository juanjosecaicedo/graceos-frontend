import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

type Params = { params: Promise<{ id: string }> };

function fail(error: unknown) {
  if (axios.isAxiosError(error)) {
    return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
  }
  return NextResponse.json({ message: "Internal server error" }, { status: 500 });
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { data } = await api.put(`/members/${id}/avatar`, await request.json());
    return NextResponse.json(data);
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { data } = await api.delete(`/members/${id}/avatar`);
    return NextResponse.json(data);
  } catch (error) {
    return fail(error);
  }
}
