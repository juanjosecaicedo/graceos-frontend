import { NextResponse } from "next/server";
import axios from "axios";
import api from "@/lib/api";

export async function GET() {
  try {
    const { data } = await api.get("/ai/assistant/conversations");
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
