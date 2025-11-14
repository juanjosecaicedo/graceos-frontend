
import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;

  try {

  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;

  try {

  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}