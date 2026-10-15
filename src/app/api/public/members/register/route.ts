import { NextRequest, NextResponse } from "next/server"
import axios from "axios";
import api from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = await api.post("/public/member", body, {
      headers: {
        'X-Public-Api-Key': process.env.NEXT_PUBLIC_API_KEY
      }
    });
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}