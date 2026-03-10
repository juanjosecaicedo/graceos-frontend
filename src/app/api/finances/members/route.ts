import {NextRequest, NextResponse} from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import {HTTP_STATUS} from "@/lib/http-status";
import {MemberService as service} from "@/modules/members/services/memberService"

export async function GET(request: NextRequest) {
  try {
    const data = await service.getMembersForField()
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "finances/members")
  }
}