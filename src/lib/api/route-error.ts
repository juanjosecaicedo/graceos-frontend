import axios from "axios";
import { NextResponse } from "next/server";

export function handleProxyError(error: unknown) {
  if (axios.isAxiosError(error)) {
    return NextResponse.json(
      error.response?.data ?? { message: error.message },
      { status: error.response?.status ?? 500 },
    );
  }

  return NextResponse.json({ message: "Internal error" }, { status: 500 });
}

export function extractPaginatedParams(
  requestUrl: string,
  maxPerPage = 100,
): Record<string, string> {
  const { searchParams } = new URL(requestUrl);
  const params = Object.fromEntries(searchParams);

  const rawPerPage = params.per_page ?? params.perPage;
  delete params.perPage;

  if (rawPerPage !== undefined && rawPerPage !== "") {
    const parsed = Number(rawPerPage);
    if (Number.isFinite(parsed) && parsed > 0) {
      params.per_page = String(Math.min(Math.floor(parsed), maxPerPage));
    }
  }

  return params;
}
