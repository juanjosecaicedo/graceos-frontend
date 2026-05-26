import { NextRequest, NextResponse } from "next/server";
import { HTTP_STATUS } from "@/lib/http-status";

export async function GET(request: NextRequest) {
  try {
    const { IncomeService } = await import('@/modules/incomes/services/incomeService');
    const { ExpenseService } = await import('@/modules/expenses/services/expenseService');
    const { DonationService } = await import('@/services/donationService');

    const params = new URL(request.url).searchParams;

    return NextResponse.json({
      data: {
        incomes: await IncomeService.getStatistics(),
        expenses: await ExpenseService.getStatistics(),
        donations: await DonationService.getStatistics(),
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