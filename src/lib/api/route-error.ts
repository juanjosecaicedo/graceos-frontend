import axios from "axios";
import { NextResponse } from "next/server";

export function handleProxyError(error: unknown) {
  if (axios.isAxiosError(error)) {
    return NextResponse.json(
      error.response?.data ?? { message: error.message },
      { status: error.response?.status ?? 500 },
    );
  }

  return NextResponse.json({ message: "Internal error" }, { status: 500 });
}

