import { type NextRequest, NextResponse } from "next/server"
import { HTTP_STATUS } from "@/lib/http-status"
import api from "@/lib/api"
import axios from "axios"

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const { data } = await api.put(`/notifications/${id}`);

    return NextResponse.json(data, { status: HTTP_STATUS.OK })
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
