import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS } from "@/lib/http-status";
import { UserService } from "@/services/userService";

export async function GET(request: NextRequest) {
  try {
    const { IncomeService } = await import('@/modules/incomes/services/incomeService');
    const { ExpenseService } = await import('@/modules/expenses/services/expenseService');
    const { DonationService } = await import('@/services/donationService');

    const params = new URL(request.url).searchParams;
    let churchIdParam = params.get('churchId')

    let churchId: number | null = churchIdParam ?
      (isNaN(Number.parseInt(churchIdParam)) ? null : Number.parseInt(churchIdParam)) :
      null;

    const authUser = await UserService.auth(request)
    let churchIds: number[] | undefined = []
    if (churchId) {
      churchIds = [churchId]
    } else if (!authUser.isGlobal) {
      churchIds = authUser.churchIds
    }

    return NextResponse.json({
      data: {
        incomes: await IncomeService.getStatistics(churchIds),
        expenses: await ExpenseService.getStatistics(churchIds),
        donations: await DonationService.getStatistics(churchIds),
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