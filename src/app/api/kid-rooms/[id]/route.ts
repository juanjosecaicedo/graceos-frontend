import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { errorResponse } from "@/app/api/kids-checkin/_lib/error-response";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.get(`/kid-rooms/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { data } = await api.put(`/kid-rooms/${id}`, body);
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.delete(`/kid-rooms/${id}`);
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
