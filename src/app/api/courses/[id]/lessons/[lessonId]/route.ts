import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string; lessonId: string }> }) {
  try {
    const { lessonId } = await params;
    const body = await request.json();
    const { data } = await api.put(`/course-lessons/${lessonId}`, body);
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string; lessonId: string }> }) {
  try {
    const { lessonId } = await params;
    await api.delete(`/course-lessons/${lessonId}`);
    return NextResponse.json({ message: "Lección eliminada correctamente" });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
