import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.delete('/events/planning/drafts', {
      data: body,
    });
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: 'Error interno' }, { status: 500 });
  }
}

