import {NextResponse} from "next/server";
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET() {
  try {
    const {EventService} = await import('@/services/eventService');
    const {TeamService} = await import('@/services/teamService');
    const {MemberService} = await import('@/services/memberService');
    const {ExpenseService} = await import('@/services/expenseService');
    const {IncomeService} = await import('@/services/incomeService');
    const {DonationService} = await import('@/services/donationService');

    return NextResponse.json({
      data: {
        events: await EventService.getStatistics(),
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