import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { AxiosError } from "axios";

/**
 * POST /api/auth/reset-password
 * Proxy → POST /auth/password/reset en Laravel.
 *
 * Body esperado (snake_case):
 *   token, email, password, password_confirmation, logout_other_sessions?
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const accept_language = request.headers.get("accept-language") ?? "es";

    const { data } = await api.post("/auth/password/reset", body, {
      headers: { "Accept-Language": accept_language },
    });

    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof AxiosError && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    console.error("Reset password error:", error);
    return NextResponse.json(
      { message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}