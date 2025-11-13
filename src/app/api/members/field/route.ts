import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS} from "@/lib/http-status";
import {MemberService, MemberService as service} from "@/modules/members/services/memberService"
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {

    const {searchParams} = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '50')

    const filters: Record<string, any> = {};
    if (searchParams.get('search')) filters.search = searchParams.get('search')
    if (searchParams.get('status')) filters.status = searchParams.get('status')

    const {filters: scopedFilters} = await MemberService.withChurchScope(request, filters)
    const data = await service.fieldData(page, perPage, scopedFilters)

  return NextResponse.json(data, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    NextResponse.json({
      error: "Error",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}