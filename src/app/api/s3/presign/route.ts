import { NextRequest, NextResponse } from "next/server";
import { getPresignedUrl } from "@/app/actions/actions";
import { HTTP_STATUS } from "@/lib/http-status";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, size, checksum } = body || {};

    if (!type || typeof type !== 'string' || !size || !checksum) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: HTTP_STATUS.BAD_REQUEST });
    }

    const result = await getPresignedUrl(type, Number(size), String(checksum));
    return NextResponse.json(result, { status: HTTP_STATUS.OK });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: 'Failed to create presigned URL', details: message }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
  }
}
