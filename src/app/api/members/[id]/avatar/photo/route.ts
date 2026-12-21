import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getForwardHeaders } from "@/lib/api";

const LARAVEL_API_URL = process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const form = await request.formData();
    const photo = form.get("photo");

    const forwardForm = new FormData();
    if (photo instanceof File) forwardForm.append("photo", photo, photo.name);

    const session = await auth();
    const token = session?.user?.access_token;

    const response = await fetch(`${LARAVEL_API_URL}/members/${id}/avatar/photo`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(await getForwardHeaders()),
      },
      body: forwardForm,
    });

    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
