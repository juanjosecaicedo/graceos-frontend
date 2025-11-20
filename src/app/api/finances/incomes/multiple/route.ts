import { NextRequest, NextResponse } from "next/server";
import { getStatusMessage, HTTP_STATUS } from "@/lib/http-status";
import { incomeMultipleSchema } from "@/modules/incomes/validations";
import { IncomeService as service } from "@/modules/incomes/services/incomeService";
import { parseDate } from "@/lib/utils";
import { requireApiAccess } from "@/lib/permissionManager";

export async function POST(request: NextRequest) {
    const auth = await requireApiAccess(request, "INCOMES");
    if (!auth.ok) return auth.response;

    try {
        const body = await request.json();

        // Parse dates for each income
        if (body.incomes && Array.isArray(body.incomes)) {
            body.incomes = body.incomes.map((income: any) => ({
                ...income,
                date: income.date ? parseDate(income.date) : new Date()
            }));
        }

        const result = incomeMultipleSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json({
                error: result.error.format(),
            }, {
                status: HTTP_STATUS.BAD_REQUEST,
                statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
            });
        }

        const { name, categoryId, churchId, incomes } = result.data;

        // Create all incomes
        const createdIncomes = await Promise.all(
            incomes.map(async (income) => {
                const incomeData = {
                    name: name,
                    categoryId: categoryId,
                    donor: income.donor,
                    memberId: income.memberId,
                    amount: income.amount.toString(),
                    date: income.date,
                    churchId: churchId
                };
                return await service.store(incomeData);
            })
        );

        return NextResponse.json({
            data: createdIncomes
        }, {
            status: HTTP_STATUS.CREATED,
            statusText: getStatusMessage(HTTP_STATUS.CREATED)
        });
    } catch (e) {
        return NextResponse.json({
            error: "Error al crear los ingresos múltiples",
            details: e instanceof Error ? e.message : 'Error desconocido'
        }, {
            status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
            statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        });
    }
}
