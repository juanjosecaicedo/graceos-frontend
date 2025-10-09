import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS} from "@/lib/http-status";
import {UserService} from "@/services/userService";

export async function GET(request: NextRequest) {
  try {
    const {IncomeService} = await import('@/services/incomeService');
    const {ExpenseService} = await import('@/services/expenseService');
    const {DonationService} = await import('@/services/donationService');

    const params = new URL(request.url).searchParams;
    let churchIdParam = params.get('churchId')

    let churchId: number | null = churchIdParam ?
      (isNaN(Number.parseInt(churchIdParam)) ? null : Number.parseInt(churchIdParam)) :
      null;

    const authUser = await UserService.auth(request)
    let churchIds: number[] | undefined = []
    if (!authUser.isGlobal) {
      churchIds = authUser.churchIds
    }

    return NextResponse.json({
      data: {
        incomes: await IncomeService.getStatistics(churchId, churchIds),
        expenses: await ExpenseService.getStatistics(churchId, churchIds),
        donations: await DonationService.getStatistics(churchId, churchIds),
      },
    }, {
      status: HTTP_STATUS.OK,
    });
  } catch (error) {
    console.error('Error fetching income statistics:', error);
    return NextResponse.json({
      error: 'Failed to fetch income statistics',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}