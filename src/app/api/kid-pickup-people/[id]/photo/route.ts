import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import { errorResponse } from "@/app/api/kids-checkin/_lib/error-response";

/** Streams the private photo the teacher compares at hand-over. */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const response = await api.get(`/kid-pickup-people/${id}/photo`, { responseType: "arraybuffer" });
    return new NextResponse(response.data, {
      headers: {
        "Content-Type": String(response.headers["content-type"] ?? "image/jpeg"),
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
