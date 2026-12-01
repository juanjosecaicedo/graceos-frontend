import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import api, { getForwardHeaders } from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Params = { params: Promise<{ id: string }> };

const LARAVEL_API_URL =
  process.env.LARAVEL_INTERNAL_API_URL ||
  process.env.LARAVEL_API_URL ||
  process.env.NEXT_PUBLIC_LARAVEL_API_URL ||
  "http://localhost/api/v1";

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { data } = await api.get(`/worship/songs/${id}/files`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      const body = await request.json();
      const { data } = await api.post(`/worship/songs/${id}/files`, body);
      return NextResponse.json(data, { status: 201 });
    }
    const form = await request.formData();
    const forwardForm = new FormData();
    const file = form.get("file") as File | null;
    const name = form.get("name");
    if (file) forwardForm.append("file", file, file.name);
    if (name !== null && String(name).trim()) forwardForm.append("name", String(name));

    const session = await auth();
    const token = session?.user?.access_token;
    const forwardHeaders = await getForwardHeaders();
    const response = await fetch(`${LARAVEL_API_URL}/worship/songs/${id}/files`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...forwardHeaders,
      },
      body: forwardForm,
    });
    const raw = await response.text();
    let data: Record<string, unknown> = {};
    if (raw) {
      try {
        data = JSON.parse(raw) as Record<string, unknown>;
      } catch {
        data = { message: raw };
      }
    }
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return handleProxyError(error);
  }
}
