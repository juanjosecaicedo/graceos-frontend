import { type NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

/** Quienes se pueden mencionar con @ en un grupo o canal. */
export async function GET(
  _request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const { data } = await api.get(`/chat/conversations/${id}/mentionable`);
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json(
      { message: "Internal server error fetching mentionable people" },
      { status: 500 }
    );
  }
}
