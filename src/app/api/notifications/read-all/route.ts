import { NextResponse } from "next/server"
import { HTTP_STATUS } from "@/lib/http-status"
import api from "@/lib/api"
import axios from "axios"

export async function PATCH() {
  try {
    const { data } = await api.patch("/notifications/read-all");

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
