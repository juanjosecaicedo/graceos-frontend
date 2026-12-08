import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import api from "@/lib/api";

// The answer can take a while: several tool calls plus the model's text.
export const maxDuration = 120;

/** Collects an error body that arrived as a stream so it can be returned as JSON, unchanged. */
async function readJson(stream: Readable): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const text = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

/**
 * Proxies one chat turn to Laravel and passes its Vercel UI message stream
 * through as it arrives (no buffering, no transformation).
 */
export async function POST(request: NextRequest) {
  const body = await request.json();

  try {
    const response = await api.post("/ai/assistant/chat", body, {
      responseType: "stream",
      timeout: 120_000,
      validateStatus: () => true,
      headers: {
        Accept: "text/event-stream",
        "Accept-Language": request.headers.get("accept-language") ?? "es",
      },
      signal: request.signal,
    });
    const stream = response.data as Readable;

    if (response.status >= 400) {
      return NextResponse.json(await readJson(stream), { status: response.status });
    }

    return new Response(Readable.toWeb(stream) as ReadableStream, {
      status: response.status,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
        "x-vercel-ai-ui-message-stream": response.headers["x-vercel-ai-ui-message-stream"] ?? "v1",
      },
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
