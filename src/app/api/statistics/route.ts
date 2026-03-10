import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS } from "@/lib/http-status";
import { requireApiAccess } from "@/lib/permissionManager";


export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "DASHBOARD");
  if (!auth.ok) return auth.response;

  try {
    const { EventService } = await import('@/modules/events/services/eventService');
    const { MemberService } = await import('@/modules/members/services/memberService');
    const { IncomeService } = await import('@/modules/incomes/services/incomeService');
    const { DonationService } = await import('@/services/donationService');
    const { AttendanceService } = await import('@/services/attendanceService')
    const { FinancialService } = await import('@/services/financialService');

    const params = new URL(request.url).searchParams;
    const yearParam = params.get('year')

    const churchIds = await EventService.getChurchIds(request);
    const year = yearParam ? Number(yearParam) : new Date().getFullYear();

    return NextResponse.json({
      data: {
        events: await EventService.getStatistics(churchIds, year),
        donations: await DonationService.getStatistics(churchIds),
        incomes: await IncomeService.getStatistics(churchIds),
        members: await MemberService.getStatistics(churchIds, year),
        eventAttendance: await AttendanceService.getStatistics(churchIds),
        financial: await FinancialService.getStatistics(churchIds, year),
      }
    }, {
      status: HTTP_STATUS.OK,
    })

  } catch (error) {
    console.error(error)
    return NextResponse.json({
      error: 'Error al obtener las estadísticas.',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}