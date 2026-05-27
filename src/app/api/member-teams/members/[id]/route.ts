import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";
import { formMembersTeamSchema } from "@/lib/validations";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return NextResponse.json({}, { status: HTTP_STATUS.OK });
  } catch (e) {
    return handleApiError(e, "member-teams/members/[id]")
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const result = formMembersTeamSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: HTTP_STATUS.BAD_REQUEST });
    }

    return NextResponse.json({}, { status: HTTP_STATUS.OK });
  } catch (e) {
    return handleApiError(e, "member-teams/members/[id]")
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return NextResponse.json({}, { status: HTTP_STATUS.OK });
  } catch (e) {
    return NextResponse.json({ error: "Failed to remove team members" }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
  }
}
