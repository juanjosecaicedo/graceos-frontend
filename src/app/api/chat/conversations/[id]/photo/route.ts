import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const incoming = await request.formData();
    const photo = incoming.get("photo");
    const form = new FormData();
    if (photo instanceof File) form.append("photo", photo, photo.name);

    const { data } = await api.post(`/chat/conversations/${id}/photo`, form, {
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
    const { data } = await api.delete(`/chat/conversations/${id}/photo`);
    return NextResponse.json(data);
  } catch (error) {
    return handleProxyError(error);
  }
}
