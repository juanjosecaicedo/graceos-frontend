import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getForwardHeaders } from "@/lib/api";
import { churchHeader } from "@/lib/church-scope/server";

const LARAVEL_API_URL =
  process.env.LARAVEL_INTERNAL_API_URL ||
  process.env.LARAVEL_API_URL ||
  process.env.NEXT_PUBLIC_LARAVEL_API_URL ||
  "http://localhost/api/v1";

/**
 * Forwards a multipart form to Laravel as it is. Axios cannot stream a FormData
 * built in a Route Handler, so this one uses fetch; Laravel's response and status
 * are returned untouched.
 */
export async function forwardMultipart(path: string, form: FormData) {
  const session = await auth();
  const token = session?.user?.access_token;
  const forwardHeaders = await getForwardHeaders();
  const response = await fetch(`${LARAVEL_API_URL}${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...forwardHeaders,
      ...(await churchHeader(path)),
    },
    body: form,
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
}
