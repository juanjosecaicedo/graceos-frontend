import { baseIncomeSchema } from "@/modules/incomes/validations";
import { DonationService as service } from "@/services/donationService";
import { HTTP_STATUS } from "@/lib/http-status";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { parseDate } from "@/lib/utils";
import { requireApiAccess } from "@/lib/permissionManager";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "DONATIONS");
  if (!auth.ok) return auth.response;

  try {
    const { id: ID } = await params;
    const id = parseInt(ID);
    if (isNaN(id)) {
      return new Response(JSON.stringify({
        error: "ID inválido",
      }), {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const body = await request.json();
    if (body.date) {
      body.date = parseDate(body.date)
    }

    const partial = baseIncomeSchema.partial()
    const result = partial.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      })
    }


    const updateData: any = { ...result.data };
    
    // Map categoryId to campaignId if present
    if (updateData.categoryId) {
      updateData.campaignId = updateData.categoryId;
      delete updateData.categoryId;
    }

    // Convert amount to string if present (Drizzle decimal expects string)
    if (updateData.amount !== undefined) {
      updateData.amount = updateData.amount.toString();
    }

    const data = await service.update(id, updateData);
    return NextResponse.json({ data }, {
      status: HTTP_STATUS.OK,
    });
  } catch (e) {
    return handleApiError(e, "finances/donations/[id]")
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "DONATIONS");
  if (!auth.ok) return auth.response;

  try {
    const { id: ID } = await params;
    const id = parseInt(ID);
    if (isNaN(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: HTTP_STATUS.BAD_REQUEST })
    }

    await service.destroy(id);
    return NextResponse.json({
      message: "Donativo eliminado correctamente",
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    return handleApiError(e, "finances/donations/[id]")
  }
}