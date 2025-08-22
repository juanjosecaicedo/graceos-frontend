import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS} from "@/lib/http-status";
import {UserService} from "@/services/userService";
import {requireApiAccess} from "@/lib/permissionManager";


export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "DASHBOARD");
  if (!auth.ok) return auth.response;

  try {
    const {EventService} = await import('@/services/eventService');
    const {TeamService} = await import('@/services/teamService');
    const {MemberService} = await import('@/services/memberService');
    const {ExpenseService} = await import('@/services/expenseService');
    const {IncomeService} = await import('@/services/incomeService');
    const {DonationService} = await import('@/services/donationService');
    const {EventAttendanceService} = await import('@/services/eventAttendanceService')
    const {FinancialService} = await import('@/services/financialService');

    const params = new URL(request.url).searchParams;
    let churchIdParam = params.get('churchId')

    let churchId: number | null = churchIdParam ?
      (isNaN(Number.parseInt(churchIdParam)) ? null : Number.parseInt(churchIdParam)) :
      null;

    const authUser = await UserService.auth(request)
    if (!authUser.isGlobal && !churchId) {
      churchId = authUser.churchId
    }


    return NextResponse.json({
      data: {
        events: await EventService.getStatistics(churchId),
        donations: await DonationService.getStatistics(churchId),
        incomes: await IncomeService.getStatistics(churchId),
        members: await MemberService.getStatistics(churchId),
        eventAttendance: await EventAttendanceService.getStatistics(churchId),
        financial: await FinancialService.getStatistics(churchId),
      }
    }, {
      status: HTTP_STATUS.OK,
    })

  } catch (error) {
    return NextResponse.json({
      error: 'Error al obtener las estadísticas.',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}