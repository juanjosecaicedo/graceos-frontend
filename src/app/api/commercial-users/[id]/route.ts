import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    {error: "Invalid id"},
    {status: HTTP_STATUS.BAD_REQUEST}
  )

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

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    {error: "Invalid id"},
    {status: HTTP_STATUS.BAD_REQUEST}
  )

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

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    {error: "Invalid id"},
    {status: HTTP_STATUS.BAD_REQUEST}
  )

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