import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const incoming = await request.formData();
    const image = incoming.get("image");
    const form = new FormData();
    if (image instanceof File) form.append("image", image, image.name);
    form.append("name", String(incoming.get("name") ?? ""));

    const { data } = await api.post(`/chat/sticker-packs/${id}/stickers`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return handleProxyError(error);
  }
}
