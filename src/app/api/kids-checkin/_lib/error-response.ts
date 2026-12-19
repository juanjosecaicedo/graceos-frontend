import { NextResponse } from "next/server";
import axios from "axios";

/** Passes Laravel's error through untouched. */
export function errorResponse(error: unknown) {
  if (axios.isAxiosError(error)) {
    return NextResponse.json(error.response?.data, {
      status: error.response?.status ?? 500,
    });
  }
  return NextResponse.json({ message: "Error interno" }, { status: 500 });
}
