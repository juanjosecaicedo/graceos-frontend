import {NextRequest, NextResponse} from "next/server";
import {TeamService as service} from "@/services/teamService"
import {HTTP_STATUS} from "@/lib/http-status";
import {formMembersTeamSchema} from "@/lib/validations";

export async function GET(request: Request, {params}: { params: Promise<{ id: string }> }) {
  try {
    const {id} = await params;
    const data = await service.getMembers(parseInt(id, 10))
    return NextResponse.json({data}, {status: HTTP_STATUS.OK});
  } catch (e) {
    return NextResponse.json({error: "Failed to fetch team members"}, {status: HTTP_STATUS.INTERNAL_SERVER_ERROR});
  }
}

export async function POST(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  try {
    const {id} = await params;
    const body = await request.json();

    const result = formMembersTeamSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({error: result.error.format()}, {status: HTTP_STATUS.BAD_REQUEST});
    }
    const {members} = result.data;
    for (const member of members) {
      const memberId = member.id;
      if (isNaN(memberId)) {
        return NextResponse.json({error: "Invalid member ID"}, {status: HTTP_STATUS.BAD_REQUEST});
      }
      if (member.memberTeamId) {
        // TODO: Handle update logic if needed
        await service.updateMember(member.memberTeamId, member.teamLead || false);
      } else {
        await service.addMember({
          memberId: memberId,
          teamId: parseInt(id, 10),
          teamLead: member.teamLead || false
        });
      }
    }

    return NextResponse.json({
      message: "Members saved successfully",
      data: members
    }, {status: HTTP_STATUS.OK});
  } catch (e) {
    return NextResponse.json({error: "Failed to fetch team members"}, {status: HTTP_STATUS.INTERNAL_SERVER_ERROR});
  }
}

export async function DELETE(request: Request, {params}: { params: Promise<{ id: string }> }) {
  try {
    const {id} = await params;
    const data = await service.removeMembers(parseInt(id, 10))
    return NextResponse.json({data}, {status: HTTP_STATUS.OK});
  } catch (e) {
    return  NextResponse.json({error: "Failed to remove team members"}, {status: HTTP_STATUS.INTERNAL_SERVER_ERROR});
  }
}
