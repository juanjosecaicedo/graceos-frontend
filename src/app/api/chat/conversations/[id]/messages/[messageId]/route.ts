import { type NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string; messageId: string }> }
) {
  try {
    const { id, messageId } = await props.params;
    const body = await request.json();
    const { data } = await api.delete(`/chat/conversations/${id}/messages/${messageId}`, { data: body });
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error deleting message" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string; messageId: string }> }
) {
  try {
    const { id, messageId } = await props.params;
    const body = await request.json();
    const { data } = await api.patch(`/chat/conversations/${id}/messages/${messageId}`, body);
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error editing message" }, { status: 500 });
  }
}
