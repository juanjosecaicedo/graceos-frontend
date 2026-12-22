import { connection, NextResponse } from "next/server";
import { HTTP_STATUS } from "@/lib/http-status";
import api from "@/lib/api";

export async function GET() {
  // Depende de la sesión: evita que el build la prerenderice y reciba un 401.
  await connection();

  try {
    const { data: raw } = await api.get("/statistics");
    const st = raw?.data ?? {};

    const incomeCurrent = Number(st.incomes?.total_incomes_current_month ?? 0);
    const incomePrev = Number(st.incomes?.total_incomes_previous_month ?? 0);
    const incomeGrowth = Number(st.incomes?.growth_percentage ?? 0);

    // From income_vs_expenses in financial
    const currentMonthIdx = new Date().getMonth(); // 0 to 11
    const monthsData = st.financial?.income_vs_expenses?.tooltip_data ?? [];
    const currentMonthData = monthsData[currentMonthIdx] ?? {};
    const prevMonthData =
      monthsData[currentMonthIdx > 0 ? currentMonthIdx - 1 : 0] ?? {};

    const expenseCurrent = Number(currentMonthData.expenses ?? 0);
    const expensePrev = Number(prevMonthData.expenses ?? 0);
    const expenseGrowth =
      expensePrev > 0
        ? Number(
            (((expenseCurrent - expensePrev) / expensePrev) * 100).toFixed(2),
          )
        : 0;

    const donationTotal = Number(
      st.financial?.donation_types?.summary?.total?.replace(/[^0-9.-]+/g, "") ??
        0,
    );

    const data = {
      incomes: {
        currentMonth: String(incomeCurrent),
        lastMonth: String(incomePrev),
        vsPreviousMonth: incomeCurrent - incomePrev,
        totalMonth: String(incomeCurrent),
        totalWeek: "0",
        totalYear: String(st.incomes?.total_incomes ?? incomeCurrent),
        totalIncomesCurrentMonth: incomeCurrent,
        growthPercentage: incomeGrowth,
      },
      expenses: {
        currentMonth: String(expenseCurrent),
        lastMonth: String(expensePrev),
        vsPreviousMonth: expenseGrowth,
        totalMonth: String(expenseCurrent),
        totalWeek: "0",
        totalYear: String(expenseCurrent),
      },
      donations: {
        currentMonth: String(donationTotal),
        lastMonth: null,
        vsPreviousMonth: 0,
        totalMonth: String(donationTotal),
        totalWeek: "0",
        totalYear: String(donationTotal),
      },
    };

    return NextResponse.json({ data }, { status: HTTP_STATUS.OK });
  } catch (error) {
    console.error("Error fetching finances statistics:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch finances statistics",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      {
        status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    );
  }
}
