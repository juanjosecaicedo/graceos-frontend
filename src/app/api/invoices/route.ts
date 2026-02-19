import { type NextRequest, NextResponse } from "next/server"
import {
  createInvoiceSchema,
  invoicesQuerySchema,
  generateFromExpenseSchema,
  sendInvoiceSchema
} from "@/modules/invoices/validations/invoiceValidation"
import { InvoiceService } from "@/modules/invoices/services/invoiceService"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"
import { format } from "date-fns"
import { BillingProvider } from "@/modules/invoices/types"

/**
 * POST /api/invoices
 * Create a new invoice or generate from expense
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  try {
    // Check if this is a generate from expense request
    if (body.expenseId) {
      const result = generateFromExpenseSchema.safeParse(body);
      if (!result.success) {
        return NextResponse.json({
          error: result.error.format(),
        }, {
          status: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const invoiceResult = await InvoiceService.generateFromExpense(
        result.data.expenseId,
        {
          applyRules: result.data.applyRules,
          sendImmediately: result.data.sendImmediately,
          churchId: result.data.churchId,
        }
      );

      if (!invoiceResult.success) {
        return NextResponse.json({
          error: invoiceResult.message,
          errors: invoiceResult.errors,
        }, {
          status: HTTP_STATUS.BAD_REQUEST,
        });
      }

      return NextResponse.json({
        data: invoiceResult.invoice,
        message: "Invoice generated successfully",
      }, {
        status: HTTP_STATUS.CREATED
      });
    }

    // Regular invoice creation
    const result = createInvoiceSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    // Create invoice with items if provided
    let invoice;
    let finalInvoiceData = {
      churchId: result.data.churchId,
      commercialUserId: result.data.commercialUserId,
      invoiceType: result.data.invoiceType,
      issueDate: format(new Date(result.data.issueDate), 'yyyy-MM-dd'),
      dueDate: result.data.dueDate ? format(new Date(result.data.dueDate), 'yyyy-MM-dd') : undefined,
      totalAmount: result.data.totalAmount,
      customerName: result.data.customerName,
      customerIdentification: result.data.customerIdentification,
      customerEmail: result.data.customerEmail,
      notes: result.data.notes,
      internalNotes: result.data.internalNotes,
      prefix: result.data.prefix,
      status: "draft",
    };

    let finalItems = result.data.items || [];

    // Apply Invoice Rules
    if (result.data.churchId) {
      try {
        const { InvoiceRulesRepository } = await import("@/modules/invoices/repositories/invoiceRulesRepository");
        const { rulesEngine } = await import("@/modules/invoices/services/rulesEngine");

        const activeRules = await InvoiceRulesRepository.findActiveRules(result.data.churchId);

        if (activeRules.length > 0) {
          console.log(`Applying ${activeRules.length} rules for church ${result.data.churchId}`);

          const ruleContext = {
            sourceType: 'manual',
            invoice: finalInvoiceData,
            items: finalItems.map((item: any) => {
              const quantity = Number(item.quantity);
              const unitPrice = Number(item.unitPrice);
              const subtotal = Number(item.subtotal || (quantity * unitPrice));
              const total = Number(item.total || subtotal); // Assuming no tax/discount initially if not provided

              return {
                ...item,
                quantity,
                unitPrice,
                subtotal,
                total,
              };
            }),
            customer: {
              name: finalInvoiceData.customerName,
              identification: finalInvoiceData.customerIdentification,
              email: finalInvoiceData.customerEmail,
            }
          };

          const ruleResult = await rulesEngine.evaluateRules(activeRules, ruleContext as any);

          if (ruleResult.success) {
            console.log("Rules applied successfully", ruleResult.evaluations.filter(e => e.matched).map(e => e.rule.name));

            // Update invoice data with rule modifications
            finalInvoiceData = {
              ...finalInvoiceData,
              ...ruleResult.modifiedInvoice,
            } as any;

            // Update items with rule modifications
            if (ruleResult.modifiedItems.length > 0) {
              finalItems = ruleResult.modifiedItems.map(item => ({
                description: item.description || "",
                quantity: Number(item.quantity || 0),
                unitPrice: Number(item.unitPrice || 0),
                sku: item.sku,
                taxRate: item.taxRate ? Number(item.taxRate) : undefined,
                discountRate: item.discountRate ? Number(item.discountRate) : undefined,
                measuringUnit: item.measuringUnit || "UND",
                // Extra fields for service call
                subtotal: String(item.subtotal || 0),
                total: String(item.total || 0),
                taxAmount: item.taxAmount ? String(item.taxAmount) : undefined,
                discountAmount: item.discountAmount ? String(item.discountAmount) : undefined,
                taxCategory: item.taxCategory,
              })) as any;

              // Recalculate total amount from items if items were modified
              const newTotal = finalItems.reduce((sum: number, item: any) => sum + Number(item.total || 0), 0);
              if (newTotal > 0) {
                finalInvoiceData.totalAmount = newTotal;
              }
            }
          }
        }
      } catch (ruleError) {
        console.error("Error applying invoice rules:", ruleError);
        // Continue without rules if error occurs
      }
    }

    // Ensure items have all required fields calculated and formatted as strings
    if (finalItems.length > 0) {
      // Server-side validation: check for duplicate source items
      const sourceItems = finalItems.filter((item: any) => item.sourceType && item.sourceId) as Array<{ sourceType: 'expense' | 'income'; sourceId: number; [key: string]: any }>;
      if (sourceItems.length > 0) {
        const { InvoiceItemsRepository } = await import("@/modules/invoices/repositories/invoiceItemsRepository");
        for (const item of sourceItems) {
          const invoicedIds = await InvoiceItemsRepository.getInvoicedSourceIds(item.sourceType);
          if (invoicedIds.includes(item.sourceId)) {
            const sourceLabel = item.sourceType === 'expense' ? 'gasto' : 'ingreso';
            return NextResponse.json({
              error: `El ${sourceLabel} con ID ${item.sourceId} ya ha sido facturado.`,
            }, {
              status: HTTP_STATUS.BAD_REQUEST,
            });
          }
        }
      }

      finalItems = finalItems.map((item: any) => {
        const quantity = Number(item.quantity);
        const unitPrice = Number(item.unitPrice);
        const subtotal = Number(item.subtotal || (quantity * unitPrice));
        const total = Number(item.total || subtotal);

        return {
          description: item.description,
          quantity: String(quantity),
          unitPrice: String(unitPrice),
          subtotal: String(subtotal),
          total: String(total),
          sku: item.sku,
          taxRate: item.taxRate ? String(item.taxRate) : "0",
          taxAmount: item.taxAmount ? String(item.taxAmount) : "0",
          discountRate: item.discountRate ? String(item.discountRate) : "0",
          discountAmount: item.discountAmount ? String(item.discountAmount) : "0",
          measuringUnit: item.measuringUnit || "UND",
          taxCategory: item.taxCategory,
          sourceType: item.sourceType || null,
          sourceId: item.sourceId || null,
        };
      }) as any;

      invoice = await InvoiceService.createWithItems(finalInvoiceData as any, finalItems as any);
    } else {
      invoice = await InvoiceService.store(finalInvoiceData as any, {
        request,
        userId: (auth as any).userId
      });
    }

    // Send to Dataico immediately if requested
    if (result.data.sendImmediately && invoice) {
      try {
        await InvoiceService.sendToProvider(invoice.id, BillingProvider.DATAICO);
      } catch (sendError) {
        console.error("Error sending invoice to Dataico:", sendError);
        // Don't fail the whole request if sending fails
      }
    }

    return NextResponse.json({
      data: invoice,
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    console.error("Error creating invoice:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}

/**
 * GET /api/invoices
 * Get all invoices with pagination and filters
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "INVOICES");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);

  const query = Object.fromEntries(searchParams.entries());
  const result = invoicesQuerySchema.safeParse(query);

  if (!result.success) {
    return NextResponse.json({
      error: result.error.format(),
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }

  const { page, perPage, search, status, provider, invoiceType, churchId } = result.data;

  const filters: Record<string, any> = {};
  if (search) filters.search = search;
  if (status) filters.status = status;
  if (provider) filters.provider = provider;
  if (invoiceType) filters.invoiceType = invoiceType;
  if (churchId) filters.churchId = churchId;

  try {
    const invoices = await InvoiceService.index(page, perPage, filters);
    return NextResponse.json(invoices, { status: HTTP_STATUS.OK });
  } catch (e) {
    console.error("Error fetching invoices:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
