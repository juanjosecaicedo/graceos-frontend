import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; followUpId: string }> },
) {
  try {
    const { id, followUpId } = await params;
    const { data } = await api.get(`/members/${id}/visitor-follow-ups/${followUpId}`);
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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; followUpId: string }> },
) {
  try {
    const { id, followUpId } = await params;
    const body = await request.json();
    const { data } = await api.put(`/members/${id}/visitor-follow-ups/${followUpId}`, body);
    const payload =
      data?.follow_up && !data?.data ? { ...data, data: data.follow_up } : data;
    return NextResponse.json(payload);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; followUpId: string }> },
) {
  try {
    const { id, followUpId } = await params;
    const { data } = await api.delete(`/members/${id}/visitor-follow-ups/${followUpId}`);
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
