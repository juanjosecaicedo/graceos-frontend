import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";
import { forwardMultipart } from "@/lib/api/forward-multipart";

type Params = { params: Promise<{ id: string }> };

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

    return await forwardMultipart(`/worship/songs/${id}/files`, forwardForm);
  } catch (error) {
    return handleProxyError(error);
  }
}
