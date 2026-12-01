import { type NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function POST(
  _request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const { data } = await api.post(`/chat/conversations/${id}/read`);
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json(
      { message: "Internal server error marking messages as read" },
      { status: 500 }
    );
  }
}
