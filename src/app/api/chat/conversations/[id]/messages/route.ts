import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import api, { getForwardHeaders } from "@/lib/api";
import axios from "axios";

const LARAVEL_API_URL = process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1";

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const { searchParams } = new URL(request.url);

    const params: Record<string, string> = {};
    if (searchParams.get("per_page")) params.per_page = searchParams.get("per_page")!;
    if (searchParams.get("before_id")) params.before_id = searchParams.get("before_id")!;
    if (searchParams.get("from_id")) params.from_id = searchParams.get("from_id")!;

    const { data } = await api.get(`/chat/conversations/${id}/messages`, { params });
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json(
      { message: "Internal server error fetching messages" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const contentType = request.headers.get("content-type") || "";

    const session = await auth();
    const token = session?.user?.access_token;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();

      const forwardForm = new FormData();
      const body = form.get("body");
      if (body !== null) forwardForm.append("body", String(body));

      const replyToId = form.get("reply_to_id");
      if (replyToId !== null) forwardForm.append("reply_to_id", String(replyToId));

      const files = form.getAll("attachments");
      for (const file of files) {
        if (file instanceof File) {
          forwardForm.append("attachments[]", file, file.name);
        }
      }

      const forwardHeaders = await getForwardHeaders();
      const response = await fetch(`${LARAVEL_API_URL}/chat/conversations/${id}/messages`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...forwardHeaders,
        },
        body: forwardForm,
      });

      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }

    // JSON payload
    const jsonBody = await request.json();
    const { data } = await api.post(`/chat/conversations/${id}/messages`, jsonBody);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json(
      { message: "Internal server error sending message" },
      { status: 500 }
    );
  }
}
