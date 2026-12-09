import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const incoming = await request.formData();
    const image = incoming.get("image");
    const form = new FormData();
    if (image instanceof File) form.append("image", image, image.name);

    const { data } = await api.post(`/daily-challenges/group-competitions/${id}/image`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const { data } = await api.delete(`/daily-challenges/group-competitions/${id}/image`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
