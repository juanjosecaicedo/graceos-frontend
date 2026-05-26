import { NextRequest, NextResponse } from "next/server";
import { ExpenseStatsService } from "@/modules/expenses/services/ExpenseStatsService";
import { requireApiAccess } from "@/lib/permissionManager";
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { expenseStatsQuerySchema } from "@/modules/expenses/validations";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "EXPENSES");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = expenseStatsQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const data = await ExpenseStatsService.getCompleteDashboard()

    return NextResponse.json({ data }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });

  } catch (error) {
    return NextResponse.json({
      error: "Error al obtener las estadísticas",
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }

}