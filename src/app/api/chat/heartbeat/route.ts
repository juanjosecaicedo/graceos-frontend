import { NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function POST() {
  try {
    const { data } = await api.post("/chat/heartbeat");
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json(
      { message: "Internal server error updating heartbeat" },
      { status: 500 }
    );
  }
}
