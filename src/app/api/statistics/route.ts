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
    const {AttendanceService} = await import('@/services/attendanceService')
    const {FinancialService} = await import('@/services/financialService');

    const params = new URL(request.url).searchParams;
    let churchIdParam = params.get('churchId')

    let churchId: number | null = churchIdParam ?
      (isNaN(Number.parseInt(churchIdParam)) ? null : Number.parseInt(churchIdParam)) :
      null;

    const authUser = await UserService.auth(request)
    let churchIds: number[] | undefined = []
    if (!authUser.isGlobal && !authUser.churchIds) {
      churchIds = authUser.churchIds
    }

    return NextResponse.json({
      data: {
        events: await EventService.getStatistics(churchId, churchIds),
        donations: await DonationService.getStatistics(churchId, churchIds),
        incomes: await IncomeService.getStatistics(churchId, churchIds),
        members: await MemberService.getStatistics(churchId, churchIds),
        eventAttendance: await AttendanceService.getStatistics(churchId, churchIds),
        financial: await FinancialService.getStatistics(churchId, churchIds),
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