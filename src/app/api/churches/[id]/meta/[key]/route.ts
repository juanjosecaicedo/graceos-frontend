import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string; key: string }> },
) {
  try {
    const { id, key } = await context.params;
    const { data } = await api.delete(
      `/churches/${id}/metas/${encodeURIComponent(key)}`,
    );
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

