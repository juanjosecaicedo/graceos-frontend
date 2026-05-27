import { baseIncomeSchema } from "@/modules/incomes/validations";
import { HTTP_STATUS } from "@/lib/http-status";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { parseDate } from "@/lib/utils";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

  try {
    const { id: ID } = await params;


    return NextResponse.json({ data: {} }, {
      status: HTTP_STATUS.OK,
    });
  } catch (e) {
    return handleApiError(e, "finances/donations/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: ID } = await params;


    return NextResponse.json({
      message: "Donativo eliminado correctamente",
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    return handleApiError(e, "finances/donations/[id]")
  }
}