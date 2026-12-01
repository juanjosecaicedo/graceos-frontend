import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const { data } = await api.get(`/pastoral-visits/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const { data } = await api.put(`/pastoral-visits/${id}`, await request.json());
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    await api.delete(`/pastoral-visits/${id}`);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleProxyError(error);
  }
}
