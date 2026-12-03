import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { handleProxyError } from "@/lib/api/route-error";

type Params = { params: Promise<{ id: string }> };

/** Laravel answers with a text file; it is passed on with its download headers. */
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const query = Object.fromEntries(new URL(request.url).searchParams);
    const response = await api.get<string>(`/worship/songs/${id}/export`, {
      params: query,
      responseType: "text",
      transformResponse: (raw) => raw,
    });
    return new NextResponse(response.data, {
      status: 200,
      headers: {
        "Content-Type": String(response.headers["content-type"] ?? "text/plain; charset=UTF-8"),
        "Content-Disposition": String(response.headers["content-disposition"] ?? "attachment"),
      },
    });
  } catch (error) {
    return handleProxyError(error);
  }
}
