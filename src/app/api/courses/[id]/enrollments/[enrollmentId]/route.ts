import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string; enrollmentId: string }> }) {
  try {
    const { enrollmentId } = await params;
    await api.delete(`/course-enrollments/${enrollmentId}`);
    return NextResponse.json({ message: "Inscripción eliminada correctamente" });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
