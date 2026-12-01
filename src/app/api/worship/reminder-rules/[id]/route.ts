import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { data } = await api.get(`/worship/reminder-rules/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { data } = await api.put(`/worship/reminder-rules/${id}`, body);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { data } = await api.patch(`/worship/reminder-rules/${id}`, body);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { data } = await api.delete(`/worship/reminder-rules/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
